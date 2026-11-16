<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $customer = $request->user('customer');
        abort_unless($customer instanceof User, 403);

        return Inertia::render('customer/dashboard', [
            'customer' => $customer->only(['name', 'email', 'phone']),
            'orders' => $customer->orders()
                ->latest()
                ->limit(5)
                ->get(['id', 'public_id', 'status', 'payment_status', 'total_poysha', 'created_at']),
            'addresses' => $customer->addresses()
                ->orderByDesc('is_default')
                ->latest()
                ->limit(3)
                ->get(['id', 'label', 'recipient_name', 'district', 'upazila', 'area', 'is_default']),
        ]);
    }
}
