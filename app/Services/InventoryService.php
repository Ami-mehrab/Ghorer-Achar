<?php

namespace App\Services;

use App\Models\Admin;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    public function setStock(ProductVariant $variant, int $newStock, ?Admin $actor, ?string $note = null): ProductVariant
    {
        return DB::transaction(function () use ($variant, $newStock, $actor, $note): ProductVariant {
            $lockedVariant = ProductVariant::query()->lockForUpdate()->findOrFail($variant->id);

            if ($newStock < $lockedVariant->stock_reserved) {
                throw ValidationException::withMessages([
                    'stock_on_hand' => 'Stock cannot be set below the quantity reserved for open orders.',
                ]);
            }

            $delta = $newStock - $lockedVariant->stock_on_hand;
            $lockedVariant->update(['stock_on_hand' => $newStock]);

            if ($delta !== 0) {
                StockMovement::query()->create([
                    'product_variant_id' => $lockedVariant->id,
                    'admin_id' => $actor?->id,
                    'type' => 'adjustment',
                    'quantity_delta' => $delta,
                    'note' => $note,
                ]);
            }

            return $lockedVariant->refresh();
        }, 3);
    }
}
