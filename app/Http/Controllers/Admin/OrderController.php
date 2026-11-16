<?php

namespace App\Http\Controllers\Admin;

use App\Actions\TransitionOrder;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Admin;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(OrderStatus::class)],
            'payment_status' => ['nullable', Rule::enum(PaymentStatus::class)],
        ]);

        return Inertia::render('admin/orders/index', [
            'orders' => Order::query()
                ->withCount('items')
                ->when($filters['q'] ?? null, fn ($query, string $search) => $query->where(
                    fn ($query) => $query
                        ->where('public_id', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%"),
                ))
                ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
                ->when($filters['payment_status'] ?? null, fn ($query, string $status) => $query->where('payment_status', $status))
                ->latest()
                ->paginate(20)
                ->withQueryString(),
            'statuses' => array_column(OrderStatus::cases(), 'value'),
            'payment_statuses' => array_column(PaymentStatus::cases(), 'value'),
            'filters' => $filters,
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'items',
            'payments',
            'statusHistory.admin:id,name',
            'statusHistory.user:id,name',
        ]);

        return Inertia::render('admin/orders/show', [
            'order' => $this->present($order),
            'statuses' => array_column(OrderStatus::cases(), 'value'),
        ]);
    }

    public function invoice(Order $order): Response
    {
        $order->load(['items', 'payments']);

        return Inertia::render('admin/orders/invoice', [
            'order' => $this->present($order),
        ]);
    }

    public function updateStatus(
        UpdateOrderStatusRequest $request,
        Order $order,
        TransitionOrder $transition,
    ): RedirectResponse {
        $admin = $request->user('admin');
        abort_unless($admin instanceof Admin, 403);
        $transition->handle(
            $order,
            OrderStatus::from($request->validated('status')),
            $admin,
            $request->validated('note'),
        );

        return back()->with('status', 'Order status updated.');
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Order $order): array
    {
        return [
            'public_id' => $order->public_id,
            'status' => $order->status->value,
            'payment_method' => $order->payment_method,
            'payment_status' => $order->payment_status->value,
            'customer_name' => $order->customer_name,
            'customer_email' => $order->customer_email,
            'customer_phone' => $order->customer_phone,
            'shipping_region' => $order->shipping_region,
            'shipping_city' => $order->shipping_city,
            'shipping_postal_code' => $order->shipping_postal_code,
            'shipping_address' => $order->shipping_address,
            'customer_note' => $order->customer_note,
            'subtotal_poysha' => $order->subtotal_poysha,
            'discount_poysha' => $order->discount_poysha,
            'shipping_poysha' => $order->shipping_poysha,
            'total_poysha' => $order->total_poysha,
            'created_at' => $order->created_at?->toDateTimeString(),
            'items' => $order->items->map(fn ($item): array => [
                'product_name' => $item->product_name,
                'variant_name' => $item->variant_name,
                'sku' => $item->sku,
                'quantity' => $item->quantity,
                'unit_price_poysha' => $item->unit_price_poysha,
                'line_total_poysha' => $item->line_total_poysha,
            ])->values(),
            'payments' => $order->payments->map(fn ($payment): array => [
                'gateway' => $payment->gateway,
                'status' => $payment->status,
                'gateway_reference' => $payment->gateway_reference,
                'amount_poysha' => $payment->amount_poysha,
                'paid_at' => $payment->paid_at?->toDateTimeString(),
            ])->values(),
            'history' => $order->relationLoaded('statusHistory')
                ? $order->statusHistory->map(fn ($history): array => [
                    'from_status' => $history->from_status,
                    'to_status' => $history->to_status,
                    'note' => $history->note,
                    'created_at' => $history->created_at?->toDateTimeString(),
                    'actor' => $history->admin?->name ?? $history->user?->name ?? 'System',
                ])->values()
                : [],
        ];
    }
}
