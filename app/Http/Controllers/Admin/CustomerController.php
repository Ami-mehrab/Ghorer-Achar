<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        return Inertia::render('admin/customers/index', [
            'customers' => User::query()
                ->withCount('orders')
                ->withSum('orders', 'total_poysha')
                ->when($filters['q'] ?? null, fn ($query, string $search) => $query->where(
                    fn ($query) => $query
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%"),
                ))
                ->orderBy('name')
                ->paginate(25)
                ->withQueryString(),
            'filters' => $filters,
        ]);
    }

    public function show(User $customer): Response
    {
        $customer->load([
            'addresses' => fn ($query) => $query->orderByDesc('is_default')->latest(),
            'orders' => fn ($query) => $query->latest()->limit(20),
        ]);

        return Inertia::render('admin/customers/show', [
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'created_at' => $customer->created_at?->toDateTimeString(),
                'addresses' => $customer->addresses->map(fn ($address): array => [
                    'label' => $address->label,
                    'recipient_name' => $address->recipient_name,
                    'phone' => $address->phone,
                    'district' => $address->district,
                    'upazila' => $address->upazila,
                    'area' => $address->area,
                    'postal_code' => $address->postal_code,
                    'address' => $address->address,
                    'is_default' => $address->is_default,
                ])->values(),
                'orders' => $customer->orders->map(fn ($order): array => [
                    'public_id' => $order->public_id,
                    'status' => $order->status->value,
                    'payment_status' => $order->payment_status->value,
                    'total_poysha' => $order->total_poysha,
                    'created_at' => $order->created_at?->toDateTimeString(),
                ])->values(),
            ],
        ]);
    }
}
