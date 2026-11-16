<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCouponRequest;
use App\Models\Coupon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/coupons/index', [
            'coupons' => Coupon::query()->latest()->paginate(20),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/coupons/create');
    }

    public function edit(Coupon $coupon): Response
    {
        return Inertia::render('admin/coupons/edit', [
            'coupon' => $coupon,
        ]);
    }

    public function store(StoreCouponRequest $request): RedirectResponse
    {
        Coupon::query()->create([
            ...$request->validated(),
            'code' => Str::upper($request->validated('code')),
        ]);

        return to_route('admin.coupons.index')->with('status', 'Coupon created.');
    }

    public function update(StoreCouponRequest $request, Coupon $coupon): RedirectResponse
    {
        $coupon->update([
            ...$request->validated(),
            'code' => Str::upper($request->validated('code')),
        ]);

        return to_route('admin.coupons.index')->with('status', 'Coupon updated.');
    }

    public function destroy(Coupon $coupon): RedirectResponse
    {
        $coupon->delete();

        return to_route('admin.coupons.index')->with('status', 'Coupon deleted.');
    }
}
