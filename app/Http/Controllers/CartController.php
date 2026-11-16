<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(Request $request, CartService $carts): Response
    {
        $cart = $carts->resolve($request);

        return Inertia::render('cart/index', $this->presentCart($cart));
    }

    public function summary(Request $request, CartService $carts): JsonResponse
    {
        return response()->json($this->presentCart($carts->resolve($request)));
    }

    /**
     * @return array{items: Collection<int, array<string, mixed>>, subtotal_poysha: int}
     */
    private function presentCart(Cart $cart): array
    {
        return [
            'items' => $cart->items->map(fn (CartItem $item): array => [
                'id' => $item->id,
                'quantity' => $item->quantity,
                'variant' => [
                    'id' => $item->variant->id,
                    'name' => $item->variant->name,
                    'size_label' => $item->variant->size_label,
                    'price_poysha' => $item->variant->price_poysha,
                    'available_stock' => $item->variant->available_stock,
                    'product' => [
                        'name' => app()->getLocale() === 'bn'
                            ? ($item->variant->product->name_bn ?: $item->variant->product->name)
                            : $item->variant->product->name,
                        'slug' => $item->variant->product->slug,
                        'image' => $this->productImageUrl($item),
                    ],
                ],
                'line_total_poysha' => $item->variant->price_poysha * $item->quantity,
            ])->values(),
            'subtotal_poysha' => $cart->subtotalPoysha(),
        ];
    }

    private function productImageUrl(CartItem $item): ?string
    {
        $imagePath = $item->variant->product->images->first()?->path;

        if ($imagePath === null) {
            return null;
        }

        return Str::startsWith($imagePath, 'images/')
            ? asset($imagePath)
            : Storage::disk('public')->url($imagePath);
    }

    public function store(StoreCartItemRequest $request, CartService $carts): RedirectResponse
    {
        $validated = $request->validated();
        $carts->add(
            $carts->resolve($request),
            $validated['product_variant_id'],
            $validated['quantity'],
        );

        return to_route('cart.index')->with('status', 'Product added to your cart.');
    }

    public function update(UpdateCartItemRequest $request, CartItem $cartItem, CartService $carts): RedirectResponse
    {
        $carts->update(
            $carts->resolve($request),
            $cartItem,
            $request->validated('quantity'),
        );

        return to_route('cart.index')->with('status', 'Cart updated.');
    }

    public function destroy(Request $request, CartItem $cartItem, CartService $carts): RedirectResponse
    {
        $cart = $carts->resolve($request);
        abort_unless($cartItem->cart_id === $cart->id, 404);
        $cartItem->delete();

        return to_route('cart.index')->with('status', 'Product removed from your cart.');
    }
}
