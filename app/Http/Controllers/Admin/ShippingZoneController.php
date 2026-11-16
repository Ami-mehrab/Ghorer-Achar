<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreShippingZoneRequest;
use App\Models\ShippingZone;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ShippingZoneController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/shipping-zones/index', [
            'zones' => ShippingZone::query()->orderBy('name')->paginate(20),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/shipping-zones/create');
    }

    public function edit(ShippingZone $shippingZone): Response
    {
        return Inertia::render('admin/shipping-zones/edit', [
            'zone' => $shippingZone,
        ]);
    }

    public function store(StoreShippingZoneRequest $request): RedirectResponse
    {
        ShippingZone::query()->create($request->validated());

        return to_route('admin.shipping-zones.index')->with('status', 'Shipping zone created.');
    }

    public function update(StoreShippingZoneRequest $request, ShippingZone $shippingZone): RedirectResponse
    {
        $shippingZone->update($request->validated());

        return to_route('admin.shipping-zones.index')->with('status', 'Shipping zone updated.');
    }

    public function destroy(ShippingZone $shippingZone): RedirectResponse
    {
        if ($shippingZone->orders()->exists()) {
            $shippingZone->update(['is_active' => false]);
        } else {
            $shippingZone->delete();
        }

        return to_route('admin.shipping-zones.index')->with('status', 'Shipping zone deactivated.');
    }
}
