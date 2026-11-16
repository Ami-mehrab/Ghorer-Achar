<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderTrackingController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('storefront/tracking');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'order_id' => ['required', 'uuid'],
            'customer_phone' => ['required', 'string', 'max:32', 'regex:/^(?:\+?88)?01[3-9]\d{8}$/'],
        ]);

        $order = Order::query()
            ->where('public_id', $validated['order_id'])
            ->where('customer_phone', $validated['customer_phone'])
            ->first();

        if ($order === null) {
            throw ValidationException::withMessages([
                'order_id' => 'We could not verify that order. Check the order ID and phone number.',
            ]);
        }

        return redirect()->to(URL::temporarySignedRoute(
            'orders.confirmation',
            now()->addDays(90),
            ['order' => $order->public_id],
        ));
    }
}
