<?php

namespace App\Http\Controllers;

use App\Actions\CancelOrder;
use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('customer/orders/index', [
            'orders' => Order::query()
                ->whereBelongsTo($request->user('customer'))
                ->withCount('items')
                ->latest()
                ->paginate(10),
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $customer = $request->user('customer');
        $order = $customer->orders()->whereKey($order->getKey())->firstOrFail();

        Gate::forUser($customer)->authorize('view', $order);

        return $this->renderOrder($order, 'customer/orders/show');
    }

    public function confirmation(Order $order): Response
    {
        return $this->renderOrder($order, 'orders/show');
    }

    public function cancel(Request $request, Order $order, CancelOrder $cancelOrder): RedirectResponse
    {
        $customer = $request->user('customer');
        $order = $customer->orders()->whereKey($order->getKey())->firstOrFail();

        Gate::forUser($customer)->authorize('cancel', $order);
        $cancelOrder->handle($order, customer: $customer, note: 'Cancelled by customer.');

        return back()->with('status', 'Order cancelled.');
    }

    private function renderOrder(Order $order, string $component): Response
    {
        $order->load(['items', 'payments']);

        return Inertia::render($component, [
            'order' => [
                'public_id' => $order->public_id,
                'status' => $order->status->value,
                'payment_method' => $order->payment_method,
                'payment_status' => $order->payment_status->value,
                'customer_name' => $order->customer_name,
                'shipping_region' => $order->shipping_region,
                'shipping_city' => $order->shipping_city,
                'shipping_address' => $order->shipping_address,
                'subtotal_poysha' => $order->subtotal_poysha,
                'discount_poysha' => $order->discount_poysha,
                'shipping_poysha' => $order->shipping_poysha,
                'total_poysha' => $order->total_poysha,
                'can_cancel' => in_array($order->status, [OrderStatus::Pending, OrderStatus::Confirmed], true),
                'items' => $order->items->map(fn ($item): array => [
                    'product_name' => $item->product_name,
                    'variant_name' => $item->variant_name,
                    'quantity' => $item->quantity,
                    'line_total_poysha' => $item->line_total_poysha,
                ])->values(),
            ],
        ]);
    }
}
