<?php

namespace App\Actions;

use App\Contracts\PaymentGateway;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Enums\ReservationStatus;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\ProductVariant;
use App\Models\ShippingZone;
use App\Models\StockReservation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PlaceOrder
{
    public function __construct(private PaymentGateway $paymentGateway) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function fromCart(Cart $cart, array $data, ?User $customer): Order
    {
        $lines = $cart->items()
            ->get()
            ->map(fn ($item): array => [
                'product_variant_id' => $item->product_variant_id,
                'quantity' => $item->quantity,
            ])->all();

        if ($lines === []) {
            throw ValidationException::withMessages([
                'cart' => 'Your cart is empty.',
            ]);
        }

        return $this->handle($lines, $data, $customer, $cart);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function quickOrder(ProductVariant $variant, int $quantity, array $data, ?User $customer): Order
    {
        return $this->handle([[
            'product_variant_id' => $variant->id,
            'quantity' => $quantity,
        ]], $data, $customer);
    }

    /**
     * @param  list<array{product_variant_id: int, quantity: int}>  $lines
     * @param  array<string, mixed>  $data
     */
    private function handle(array $lines, array $data, ?User $customer, ?Cart $cart = null): Order
    {
        return DB::transaction(function () use ($lines, $data, $customer, $cart): Order {
            $zone = ShippingZone::query()
                ->whereKey($data['shipping_zone_id'])
                ->where('is_active', true)
                ->firstOrFail();

            $regions = $zone->regions ?? [];
            $requestedRegion = mb_strtolower(trim($data['shipping_region']));

            if (! collect($regions)->contains(
                fn (string $region): bool => mb_strtolower(trim($region)) === $requestedRegion,
            )) {
                throw ValidationException::withMessages([
                    'shipping_region' => 'Select a delivery region covered by the chosen shipping zone.',
                ]);
            }

            $lockedLines = [];
            $subtotal = 0;

            foreach ($lines as $line) {
                $variant = ProductVariant::query()
                    ->with('product')
                    ->lockForUpdate()
                    ->findOrFail($line['product_variant_id']);
                $quantity = $line['quantity'];

                if (! $variant->is_active || $variant->product->status !== ProductStatus::Published) {
                    throw ValidationException::withMessages([
                        'items' => 'A selected product is no longer available.',
                    ]);
                }

                if ($variant->stock_on_hand - $variant->stock_reserved < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "{$variant->product->name} ({$variant->size_label}) does not have enough stock.",
                    ]);
                }

                $subtotal += $variant->price_poysha * $quantity;
                $lockedLines[] = [$variant, $quantity];
            }

            $coupon = null;
            $discount = 0;
            $couponCode = trim((string) ($data['coupon_code'] ?? ''));

            if ($couponCode !== '') {
                $coupon = Coupon::query()
                    ->where('code', Str::upper($couponCode))
                    ->lockForUpdate()
                    ->first();

                if ($coupon === null || ! $coupon->isUsable($subtotal)) {
                    throw ValidationException::withMessages([
                        'coupon_code' => 'This coupon is invalid, expired, or does not meet its minimum order.',
                    ]);
                }

                $discount = $coupon->discountFor($subtotal);
            }

            $shipping = $zone->delivery_charge_poysha;

            if ($zone->free_shipping_threshold_poysha !== null
                && $subtotal >= $zone->free_shipping_threshold_poysha) {
                $shipping = 0;
            }

            $order = Order::query()->create([
                'public_id' => (string) Str::uuid(),
                'user_id' => $customer?->id,
                'shipping_zone_id' => $zone->id,
                'coupon_id' => $coupon?->id,
                'status' => OrderStatus::Pending,
                'payment_method' => $this->paymentGateway->key(),
                'payment_status' => PaymentStatus::Pending,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'] ?? $customer?->email,
                'customer_phone' => $data['customer_phone'],
                'shipping_region' => $data['shipping_region'],
                'shipping_city' => $data['shipping_city'],
                'shipping_postal_code' => $data['shipping_postal_code'] ?? null,
                'shipping_address' => $data['shipping_address'],
                'customer_note' => $data['customer_note'] ?? null,
                'subtotal_poysha' => $subtotal,
                'discount_poysha' => $discount,
                'shipping_poysha' => $shipping,
                'total_poysha' => $subtotal - $discount + $shipping,
            ]);
            OrderStatusHistory::query()->create([
                'order_id' => $order->id,
                'user_id' => $customer?->id,
                'to_status' => OrderStatus::Pending->value,
                'note' => 'Order placed.',
            ]);

            foreach ($lockedLines as [$variant, $quantity]) {
                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'variant_name' => $variant->name,
                    'sku' => $variant->sku,
                    'quantity' => $quantity,
                    'unit_price_poysha' => $variant->price_poysha,
                    'line_total_poysha' => $variant->price_poysha * $quantity,
                ]);

                $variant->increment('stock_reserved', $quantity);
                StockReservation::query()->create([
                    'order_id' => $order->id,
                    'product_variant_id' => $variant->id,
                    'quantity' => $quantity,
                    'status' => ReservationStatus::Reserved->value,
                ]);
            }

            if ($coupon !== null) {
                $coupon->increment('usage_count');
            }

            $paymentIntent = $this->paymentGateway->initiate(
                $order,
                $order->public_id.':'.$this->paymentGateway->key(),
            );
            $paymentStatus = PaymentStatus::from($paymentIntent->status);

            $order->update(['payment_status' => $paymentStatus]);
            Payment::query()->create([
                'order_id' => $order->id,
                'gateway' => $this->paymentGateway->key(),
                'status' => $paymentStatus->value,
                'gateway_reference' => $paymentIntent->reference,
                'idempotency_key' => $order->public_id.':'.$this->paymentGateway->key(),
                'amount_poysha' => $order->total_poysha,
                'metadata' => $paymentIntent->metadata,
            ]);

            $cart?->delete();

            return $order->load(['items', 'payments']);
        }, 3);
    }
}
