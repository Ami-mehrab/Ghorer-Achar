<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'products' => Product::query()->count(),
                'pending_orders' => Order::query()->where('status', OrderStatus::Pending)->count(),
                'orders' => Order::query()->count(),
                'low_stock_variants' => ProductVariant::query()
                    ->where('is_active', true)
                    ->whereRaw('stock_on_hand - stock_reserved <= ?', [5])
                    ->count(),
            ],
            'recent_orders' => Order::query()
                ->withCount('items')
                ->latest()
                ->limit(8)
                ->get(['id', 'public_id', 'customer_name', 'status', 'total_poysha', 'created_at']),
        ]);
    }
}
