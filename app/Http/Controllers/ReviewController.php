<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Requests\StoreReviewRequest;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(StoreReviewRequest $request, Product $product): RedirectResponse
    {
        $orderItem = OrderItem::query()
            ->whereHas('order', fn ($query) => $query
                ->where('user_id', $request->user('customer')->id)
                ->where('status', OrderStatus::Delivered->value))
            ->whereHas('variant', fn ($query) => $query->where('product_id', $product->id))
            ->whereDoesntHave('review')
            ->oldest('id')
            ->first();

        if ($orderItem === null) {
            throw ValidationException::withMessages([
                'review' => 'A review can be submitted after a delivered purchase of this product.',
            ]);
        }

        Review::query()->create([
            ...$request->validated(),
            'product_id' => $product->id,
            'user_id' => $request->user('customer')->id,
            'order_item_id' => $orderItem->id,
            'status' => 'pending',
        ]);

        return back()->with('status', 'Your review was submitted for moderation.');
    }
}
