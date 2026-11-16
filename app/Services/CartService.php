<?php

namespace App\Services;

use App\Enums\ProductStatus;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function resolve(Request $request): Cart
    {
        $sessionToken = $request->session()->getId();

        $customer = $request->user('customer');

        if ($customer === null) {
            return Cart::query()->firstOrCreate(
                ['session_token' => $sessionToken],
                ['user_id' => null],
            )->load('items');
        }

        return DB::transaction(function () use ($customer, $sessionToken): Cart {
            $cart = Cart::query()->firstOrCreate(
                ['user_id' => $customer->id],
                ['session_token' => null],
            );
            $guestCart = Cart::query()
                ->with('items')
                ->where('session_token', $sessionToken)
                ->first();

            if ($guestCart !== null && $guestCart->isNot($cart)) {
                foreach ($guestCart->items as $guestItem) {
                    $item = $cart->items()->firstOrNew([
                        'product_variant_id' => $guestItem->product_variant_id,
                    ]);
                    $item->quantity = min(50, $item->quantity + $guestItem->quantity);
                    $item->save();
                }

                $guestCart->delete();
            }

            return $cart->load('items');
        });
    }

    public function add(Cart $cart, int $variantId, int $quantity): CartItem
    {
        $variant = ProductVariant::query()
            ->whereKey($variantId)
            ->where('is_active', true)
            ->whereHas('product', fn ($query) => $query
                ->where('status', ProductStatus::Published->value))
            ->first();

        if ($variant === null) {
            throw (new ModelNotFoundException)->setModel(ProductVariant::class, [$variantId]);
        }

        $item = $cart->items()->firstOrNew(['product_variant_id' => $variant->id]);
        $newQuantity = $item->quantity + $quantity;

        if ($newQuantity > 50) {
            throw ValidationException::withMessages([
                'quantity' => 'A cart line cannot contain more than 50 units.',
            ]);
        }

        $item->quantity = $newQuantity;
        $item->save();

        return $item->load('variant.product.images');
    }

    public function update(Cart $cart, CartItem $item, int $quantity): CartItem
    {
        if ($item->cart_id !== $cart->id) {
            abort(404);
        }

        $item->update(['quantity' => $quantity]);

        return $item->refresh()->load('variant.product.images');
    }
}
