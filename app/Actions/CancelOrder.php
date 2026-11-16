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
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CancelOrder
{
    public function handle(
        Order $order,
        ?Admin $admin = null,
        ?User $customer = null,
        ?string $note = null,
    ): Order {
        return DB::transaction(function () use ($order, $admin, $customer, $note): Order {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->id);

            if (! in_array($lockedOrder->status, [OrderStatus::Pending, OrderStatus::Confirmed], true)) {
                throw ValidationException::withMessages([
                    'order' => 'This order can no longer be cancelled.',
                ]);
            }

            $previousStatus = $lockedOrder->status->value;
            $reservations = StockReservation::query()
                ->where('order_id', $lockedOrder->id)
                ->where('status', ReservationStatus::Reserved->value)
                ->lockForUpdate()
                ->get();

            foreach ($reservations as $reservation) {
                $variant = $reservation->variant()->lockForUpdate()->firstOrFail();

                if ($variant->stock_reserved < $reservation->quantity) {
                    throw new \LogicException('Reserved stock does not match the order reservation ledger.');
                }

                $variant->decrement('stock_reserved', $reservation->quantity);
                $reservation->update([
                    'status' => ReservationStatus::Released->value,
                    'released_at' => now(),
                ]);
                StockMovement::query()->create([
                    'product_variant_id' => $variant->id,
                    'order_id' => $lockedOrder->id,
                    'type' => 'reservation_released',
                    'quantity_delta' => 0,
                    'reference' => $lockedOrder->public_id,
                ]);
            }

            if ($lockedOrder->coupon_id !== null) {
                $lockedOrder->coupon()->lockForUpdate()->first()?->decrement('usage_count');
            }

            $lockedOrder->payments()
                ->where('status', PaymentStatus::Pending->value)
                ->update(['status' => PaymentStatus::Cancelled->value]);

            $lockedOrder->update([
                'status' => OrderStatus::Cancelled,
                'cancelled_at' => now(),
            ]);
            OrderStatusHistory::query()->create([
                'order_id' => $lockedOrder->id,
                'admin_id' => $admin?->id,
                'user_id' => $customer?->id,
                'from_status' => $previousStatus,
                'to_status' => OrderStatus::Cancelled->value,
                'note' => $note,
            ]);

            return $lockedOrder->refresh();
        }, 3);
    }
}
