<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStockAdjustmentRequest;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/inventory/index', [
            'variants' => ProductVariant::query()
                ->with('product:id,name')
                ->latest()
                ->paginate(30),
        ]);
    }

    public function update(
        StoreStockAdjustmentRequest $request,
        ProductVariant $variant,
        InventoryService $inventory,
    ) {
        $inventory->setStock(
            $variant,
            $request->validated('stock_on_hand'),
            $request->user('admin'),
            $request->validated('note'),
        );

        return to_route('admin.inventory.index')->with('status', 'Inventory adjusted.');
    }
}
