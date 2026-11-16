import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type Coupon = {
    id: number;
    code: string;
    discount_type: string;
    value: number;
    minimum_subtotal_poysha: number;
    usage_limit: number | null;
    starts_at: string | null;
    expires_at: string | null;
    is_active: boolean;
};

function localDateTime(value: string | null | undefined): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60_000,
    );

    return localDate.toISOString().slice(0, 16);
}

export default function AdminCouponForm({ coupon }: { coupon?: Coupon }) {
    const form = useForm({
        code: coupon?.code ?? '',
        discount_type: coupon?.discount_type ?? 'percentage',
        value: coupon?.value ?? 10,
        minimum_subtotal_poysha: coupon?.minimum_subtotal_poysha ?? 0,
        usage_limit: coupon?.usage_limit ?? null,
        starts_at: localDateTime(coupon?.starts_at),
        expires_at: localDateTime(coupon?.expires_at),
        is_active: coupon?.is_active ?? true,
    });
    const isEditing = coupon !== undefined;
    const inputClass =
        'h-11 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (coupon) {
            form.put(Admin.CouponController.update.url(coupon.id));

            return;
        }

        form.post(Admin.CouponController.store.url());
    }

    return (
        <AdminLayout>
            <Head title={isEditing ? 'Edit coupon' : 'Add coupon'} />
            <div className="mx-auto max-w-3xl">
                <Link
                    href={Admin.CouponController.index()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b] hover:underline"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to coupons
                </Link>
                <div className="mt-5">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Promotions
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        {isEditing ? 'Edit coupon' : 'Create a coupon'}
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Choose a discount, minimum basket, usage limit, and
                        active dates.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="mt-6 grid gap-5 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6"
                >
                    {Object.keys(form.errors).length > 0 && (
                        <p
                            role="alert"
                            className="rounded-lg bg-[#fff3ef] p-3 text-sm text-[#873d31]"
                        >
                            {Object.values(form.errors).join(' ')}
                        </p>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-sm font-medium">
                            Coupon code
                            <input
                                required
                                maxLength={64}
                                value={form.data.code}
                                onChange={(event) =>
                                    form.setData(
                                        'code',
                                        event.target.value.toUpperCase(),
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Discount type
                            <select
                                value={form.data.discount_type}
                                onChange={(event) =>
                                    form.setData(
                                        'discount_type',
                                        event.target.value,
                                    )
                                }
                                className={inputClass}
                            >
                                <option value="percentage">
                                    Percentage off
                                </option>
                                <option value="fixed">
                                    Fixed amount (poisha)
                                </option>
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Discount value
                            <input
                                type="number"
                                min={1}
                                max={
                                    form.data.discount_type === 'percentage'
                                        ? 100
                                        : undefined
                                }
                                required
                                value={form.data.value}
                                onChange={(event) =>
                                    form.setData(
                                        'value',
                                        Number(event.target.value),
                                    )
                                }
                                className={inputClass}
                            />
                            <span className="text-xs font-normal text-[#806b58]">
                                {form.data.discount_type === 'percentage'
                                    ? 'Enter a value from 1 to 100.'
                                    : 'Enter an amount in poisha.'}
                            </span>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Minimum subtotal (poisha)
                            <input
                                type="number"
                                min={0}
                                value={form.data.minimum_subtotal_poysha}
                                onChange={(event) =>
                                    form.setData(
                                        'minimum_subtotal_poysha',
                                        Number(event.target.value),
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Maximum uses
                            <input
                                type="number"
                                min={1}
                                value={form.data.usage_limit ?? ''}
                                onChange={(event) =>
                                    form.setData(
                                        'usage_limit',
                                        event.target.value
                                            ? Number(event.target.value)
                                            : null,
                                    )
                                }
                                placeholder="Unlimited"
                                className={inputClass}
                            />
                        </label>
                        <label className="flex items-center gap-3 self-end rounded-lg border border-[#e4dac9] px-3 py-3 text-sm">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(event) =>
                                    form.setData(
                                        'is_active',
                                        event.target.checked,
                                    )
                                }
                                className="size-4 accent-[#4b281f]"
                            />
                            Coupon is active
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Starts at
                            <input
                                type="datetime-local"
                                value={form.data.starts_at}
                                onChange={(event) =>
                                    form.setData(
                                        'starts_at',
                                        event.target.value,
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Expires at
                            <input
                                type="datetime-local"
                                value={form.data.expires_at}
                                onChange={(event) =>
                                    form.setData(
                                        'expires_at',
                                        event.target.value,
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                    </div>
                    <div className="flex justify-end gap-3">
                        <Link
                            href={Admin.CouponController.index()}
                            className="inline-flex h-11 items-center rounded-full border border-[#d9cbb8] px-5 text-sm font-semibold"
                        >
                            Cancel
                        </Link>
                        <button
                            disabled={form.processing}
                            className="h-11 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] disabled:opacity-50"
                        >
                            {form.processing
                                ? 'Saving…'
                                : isEditing
                                  ? 'Save coupon'
                                  : 'Create coupon'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
