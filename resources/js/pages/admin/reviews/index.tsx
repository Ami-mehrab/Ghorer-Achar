import { Head, useForm } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type Review = {
    id: number;
    rating: number;
    title: string | null;
    body: string;
    status: string;
    product: { name: string };
    user: { name: string } | null;
};

function ReviewCard({ review }: { review: Review }) {
    const form = useForm({ status: 'approved' });
    return (
        <article className="rounded-xl border p-5">
            <div className="flex flex-wrap justify-between gap-3">
                <div>
                    <p className="font-semibold">
                        {review.product.name} · {'★'.repeat(review.rating)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        By {review.user?.name ?? 'Guest'} · {review.status}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            form.setData('status', 'approved');
                            form.patch(
                                Admin.ReviewController.update.url(review.id),
                            );
                        }}
                        className="rounded-md border px-3 py-2 text-sm"
                    >
                        Approve
                    </button>
                    <button
                        onClick={() => {
                            form.setData('status', 'rejected');
                            form.patch(
                                Admin.ReviewController.update.url(review.id),
                            );
                        }}
                        className="rounded-md border px-3 py-2 text-sm text-destructive"
                    >
                        Reject
                    </button>
                </div>
            </div>
            {review.title && (
                <h2 className="mt-3 font-medium">{review.title}</h2>
            )}
            <p className="mt-2 text-sm">{review.body}</p>
        </article>
    );
}

export default function ReviewsIndex({
    reviews,
}: {
    reviews: { data: Review[] };
}) {
    return (
        <AdminLayout>
            <Head title="Reviews" />
            <h1 className="text-3xl font-bold">Review moderation</h1>
            <div className="mt-6 space-y-3">
                {reviews.data.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                ))}
            </div>
        </AdminLayout>
    );
}
