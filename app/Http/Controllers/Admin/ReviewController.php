<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateReviewStatusRequest;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/reviews/index', [
            'reviews' => Review::query()->with(['product:id,name,slug', 'user:id,name'])->latest()->paginate(20),
        ]);
    }

    public function update(UpdateReviewStatusRequest $request, Review $review): RedirectResponse
    {
        $review->update(['status' => $request->validated('status')]);

        return to_route('admin.reviews.index')->with('status', 'Review moderation updated.');
    }
}
