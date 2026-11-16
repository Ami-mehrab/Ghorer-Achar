import { Head, Link, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Coupon = {
    id: number;
    code: string;
    discount_type: string;
    value: number;
    minimum_subtotal_poysha: number;
    usage_count: number;
    usage_limit: number | null;
    is_active: boolean;
    starts_at: string | null;
    expires_at: string | null;
};
type PaginationLink = { url: string | null; label: string; active: boolean };

export default function CouponsIndex({
    coupons,
}: {
    coupons: { data: Coupon[]; links: PaginationLink[] };
}) {
    const deleteForm = useForm({});

    function deleteCoupon(coupon: Coupon) {
        if (window.confirm(`Delete the ${coupon.code} coupon?`)) {
            deleteForm.delete(Admin.CouponController.destroy.url(coupon.id), {
                preserveScroll: true,
            });
        }
    }

    return (
        <AdminLayout>
            <Head title="Coupons" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Promotions
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Coupons
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Create discounts and control their availability and
                        usage limits.
                    </p>
                </div>
                <Link
                    href={Admin.CouponController.create()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9]"
                >
                    <Plus aria-hidden="true" className="size-4" />
                    Add coupon
                </Link>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_auto] gap-4 bg-[#f1e9db] px-5 py-3 text-xs font-semibold tracking-wide text-[#715e4d] uppercase sm:grid">
                    <span>Promotion</span>
                    <span>Usage</span>
                    <span>Availability</span>
                    <span className="text-right">Actions</span>
                </div>
                {coupons.data.map((coupon) => (
                    <article
                        key={coupon.id}
                        className="grid gap-3 border-b border-[#eee5d8] p-4 last:border-b-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_auto] sm:items-center sm:px-5"
                    >
                        <div>
                            <h2 className="font-semibold text-[#34241c]">
                                {coupon.code}
                                <span className="ml-2 rounded-full bg-[#f1e9db] px-2.5 py-1 text-xs font-medium text-[#59483a]">
                                    {coupon.discount_type === 'percentage'
                                        ? `${coupon.value}% off`
                                        : formatPoysha(coupon.value)}
                                </span>
                            </h2>
                            <p className="mt-1 text-xs text-[#806b58]">
                                Minimum order{' '}
                                {formatPoysha(coupon.minimum_subtotal_poysha)}
                            </p>
                        </div>
                        <p className="text-sm">
                            {coupon.usage_count}
                            {coupon.usage_limit
                                ? ` / ${coupon.usage_limit}`
                                : ' uses'}
                        </p>
                        <div>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    coupon.is_active
                                        ? 'bg-[#e9f0e5] text-[#426444]'
                                        : 'bg-[#f1e9db] text-[#806b58]'
                                }`}
                            >
                                {coupon.is_active ? 'Active' : 'Inactive'}
                            </span>
                            <p className="mt-1 text-xs text-[#806b58]">
                                {coupon.expires_at
                                    ? `Expires ${new Date(coupon.expires_at).toLocaleDateString()}`
                                    : 'No expiry'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 sm:justify-end">
                            <Link
                                href={Admin.CouponController.edit(coupon.id)}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#d9cbb8] px-3 text-sm font-medium hover:border-[#a7462b]"
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                Edit
                            </Link>
                            <button
                                type="button"
                                onClick={() => deleteCoupon(coupon)}
                                disabled={deleteForm.processing}
                                aria-label={`Delete ${coupon.code}`}
                                className="grid size-9 place-items-center rounded-lg text-[#98513f] hover:bg-[#f8e8e4]"
                            >
                                <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                        </div>
                    </article>
                ))}
                {coupons.data.length === 0 && (
                    <p className="p-12 text-center text-sm text-[#806b58]">
                        No coupons yet. Create a coupon to offer a promotion.
                    </p>
                )}
                <nav
                    aria-label="Coupon pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {coupons.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url}
                                className={`rounded-lg px-3 py-2 text-xs ${
                                    link.active
                                        ? 'bg-[#4b281f] text-[#fff8e9]'
                                        : 'border border-[#e4dac9] text-[#59483a]'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={`${link.label}-${index}`}
                                className="rounded-lg border border-[#eee5d8] px-3 py-2 text-xs text-[#b8a896]"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </nav>
            </section>
        </AdminLayout>
    );
}
