<?php

namespace App\Actions;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationStatus;
use App\Models\Admin;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\StockMovement;
use App\Models\StockReservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransitionOrder
{
    public function __construct(private CancelOrder $cancelOrder) {}

    public function handle(
        Order $order,
        OrderStatus $nextStatus,
        Admin $admin,
        ?string $note = null,
    ): Order {
        if ($nextStatus === OrderStatus::Cancelled) {
            return $this->cancelOrder->handle($order, $admin, note: $note);
        }

        return DB::transaction(function () use ($order, $nextStatus, $admin, $note): Order {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->id);
            $allowed = match ($lockedOrder->status) {
                OrderStatus::Pending => [OrderStatus::Confirmed],
                OrderStatus::Confirmed => [OrderStatus::Processing],
                OrderStatus::Processing => [OrderStatus::Shipped],
                OrderStatus::Shipped => [OrderStatus::Delivered],
                default => [],
            };

            if (! in_array($nextStatus, $allowed, true)) {
                throw ValidationException::withMessages([
                    'status' => 'This order status transition is not allowed.',
                ]);
            }

            $previousStatus = $lockedOrder->status->value;
            $changes = ['status' => $nextStatus];

            if ($nextStatus === OrderStatus::Confirmed) {
                $changes['confirmed_at'] = now();
            }

            if ($nextStatus === OrderStatus::Delivered) {
                $this->consumeReservations($lockedOrder);
                $lockedOrder->payments()
                    ->where('status', PaymentStatus::Pending->value)
                    ->update([
                        'status' => PaymentStatus::Paid->value,
                        'paid_at' => now(),
                    ]);
                $changes['payment_status'] = PaymentStatus::Paid;
                $changes['delivered_at'] = now();
            }

            $lockedOrder->update($changes);
            OrderStatusHistory::query()->create([
                'order_id' => $lockedOrder->id,
                'admin_id' => $admin->id,
                'from_status' => $previousStatus,
                'to_status' => $nextStatus->value,
                'note' => $note,
            ]);

            return $lockedOrder->refresh();
        }, 3);
    }

    private function consumeReservations(Order $order): void
    {
        $reservations = StockReservation::query()
            ->where('order_id', $order->id)
            ->where('status', ReservationStatus::Reserved->value)
            ->lockForUpdate()
            ->get();

        foreach ($reservations as $reservation) {
            $variant = $reservation->variant()->lockForUpdate()->firstOrFail();

            if ($variant->stock_reserved < $reservation->quantity
                || $variant->stock_on_hand < $reservation->quantity) {
                throw new \LogicException('Reserved stock does not match the order reservation ledger.');
            }

            $variant->decrement('stock_reserved', $reservation->quantity);
            $variant->decrement('stock_on_hand', $reservation->quantity);
            $reservation->update([
                'status' => ReservationStatus::Consumed->value,
                'consumed_at' => now(),
            ]);
            StockMovement::query()->create([
                'product_variant_id' => $variant->id,
                'order_id' => $order->id,
                'type' => 'fulfilled',
                'quantity_delta' => -$reservation->quantity,
                'reference' => $order->public_id,
            ]);
        }
    }
}
