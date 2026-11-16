<?php

namespace App\Http\Controllers;

use App\Actions\PlaceOrder;
use App\Enums\ProductStatus;
use App\Http\Requests\CheckoutRequest;
use App\Http\Requests\StoreQuickOrderRequest;
use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingZone;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function show(Request $request, CartService $carts): Response
    {
        $cart = $carts->resolve($request);

        abort_if($cart->items->isEmpty(), 404);

        return Inertia::render('checkout/index', [
            'items' => $cart->items->map(fn ($item): array => [
                'name' => $item->variant->product->name,
                'variant' => $item->variant->name,
                'quantity' => $item->quantity,
                'line_total_poysha' => $item->variant->price_poysha * $item->quantity,
            ])->values(),
            'subtotal_poysha' => $cart->subtotalPoysha(),
            'shipping_zones' => ShippingZone::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'regions', 'delivery_charge_poysha', 'free_shipping_threshold_poysha']),
            'customer' => $request->user('customer')?->only(['name', 'email', 'phone']),
            'addresses' => $request->user('customer')?->addresses()
                ->orderByDesc('is_default')
                ->latest()
                ->get([
                    'id',
                    'label',
                    'recipient_name',
                    'phone',
                    'district',
                    'upazila',
                    'area',
                    'postal_code',
                    'address',
                    'is_default',
                ]) ?? [],
        ]);
    }

    public function store(CheckoutRequest $request, CartService $carts, PlaceOrder $placeOrder): RedirectResponse
    {
        $order = $placeOrder->fromCart(
            $carts->resolve($request),
            $this->withShippingArea($request->validated()),
            $request->user('customer'),
        );

        return $this->confirmationRedirect($request, $order);
    }

    public function quickOrder(
        StoreQuickOrderRequest $request,
        Product $product,
        PlaceOrder $placeOrder,
    ): RedirectResponse {
        abort_unless($product->status === ProductStatus::Published, 404);

        $validated = $request->validated();
        $variant = $product->variants()
            ->whereKey($validated['product_variant_id'])
            ->where('is_active', true)
            ->firstOrFail();
        $order = $placeOrder->quickOrder(
            $variant,
            $validated['quantity'],
            Arr::except($this->withShippingArea($validated), ['product_variant_id', 'quantity']),
            $request->user('customer'),
        );

        return $this->confirmationRedirect($request, $order);
    }

    private function confirmationRedirect(Request $request, Order $order): RedirectResponse
    {
        if ($request->user('customer') !== null) {
            return to_route('customer.orders.show', $order->public_id);
        }

        return redirect()->to(URL::temporarySignedRoute(
            'orders.confirmation',
            now()->addDays(3),
            ['order' => $order->public_id],
        ));
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function withShippingArea(array $data): array
    {
        $data['shipping_address'] = 'Area: '.$data['shipping_area']."\nAddress: ".$data['shipping_address'];
        unset($data['shipping_area']);

        return $data;
    }
}
