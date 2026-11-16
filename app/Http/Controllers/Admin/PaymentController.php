<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(PaymentStatus::class)],
        ]);

        $payments = Payment::query()
            ->with('order:id,public_id,customer_name,customer_phone,status')
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->when($filters['q'] ?? null, fn ($query, string $search) => $query->where(
                fn ($query) => $query
                    ->where('gateway_reference', 'like', "%{$search}%")
                    ->orWhereHas('order', fn ($orderQuery) => $orderQuery
                        ->where('public_id', 'like', "%{$search}%")
                        ->orWhere('customer_phone', 'like', "%{$search}%")
                        ->orWhere('customer_name', 'like', "%{$search}%")),
            ))
            ->latest()
            ->paginate(25)
            ->withQueryString()
            ->through(fn (Payment $payment): array => [
                'id' => $payment->id,
                'gateway' => $payment->gateway,
                'status' => $payment->status,
                'gateway_reference' => $payment->gateway_reference,
                'amount_poysha' => $payment->amount_poysha,
                'paid_at' => $payment->paid_at?->toDateTimeString(),
                'created_at' => $payment->created_at?->toDateTimeString(),
                'order' => $payment->order === null ? null : [
                    'public_id' => $payment->order->public_id,
                    'customer_name' => $payment->order->customer_name,
                    'customer_phone' => $payment->order->customer_phone,
                    'status' => $payment->order->status->value,
                ],
            ]);

        return Inertia::render('admin/payments/index', [
            'payments' => $payments,
            'statuses' => array_column(PaymentStatus::cases(), 'value'),
            'filters' => $filters,
        ]);
    }
}
