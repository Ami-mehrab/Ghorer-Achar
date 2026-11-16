import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type Zone = {
    id: number;
    name: string;
    regions: string[];
    delivery_charge_poysha: number;
    free_shipping_threshold_poysha: number | null;
    is_active: boolean;
};

export default function AdminShippingZoneForm({ zone }: { zone?: Zone }) {
    const form = useForm({
        name: zone?.name ?? '',
        regions: zone?.regions.join(', ') ?? '',
        delivery_charge_poysha: zone?.delivery_charge_poysha ?? 0,
        free_shipping_threshold_poysha:
            zone?.free_shipping_threshold_poysha ?? null,
        is_active: zone?.is_active ?? true,
    });
    const isEditing = zone !== undefined;
    const inputClass =
        'h-11 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            regions: data.regions
                .split(',')
                .map((region) => region.trim())
                .filter(Boolean),
        }));

        if (zone) {
            form.put(Admin.ShippingZoneController.update.url(zone.id));

            return;
        }

        form.post(Admin.ShippingZoneController.store.url());
    }

    return (
        <AdminLayout>
            <Head
                title={isEditing ? 'Edit shipping zone' : 'Add shipping zone'}
            />
            <div className="mx-auto max-w-3xl">
                <Link
                    href={Admin.ShippingZoneController.index()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b] hover:underline"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to shipping zones
                </Link>
                <div className="mt-5">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Delivery
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        {isEditing
                            ? 'Edit shipping zone'
                            : 'Add a shipping zone'}
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        A region can only match a single active delivery zone
                        during checkout.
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
                    <label className="grid gap-1.5 text-sm font-medium">
                        Zone name
                        <input
                            required
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            className={inputClass}
                        />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Districts / regions
                        <input
                            required
                            value={form.data.regions}
                            onChange={(event) =>
                                form.setData('regions', event.target.value)
                            }
                            placeholder="Dhaka, Chattogram, Sylhet"
                            className={inputClass}
                        />
                        <span className="text-xs font-normal text-[#806b58]">
                            Separate each region with a comma.
                        </span>
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-sm font-medium">
                            Delivery charge (poisha)
                            <input
                                type="number"
                                min={0}
                                required
                                value={form.data.delivery_charge_poysha}
                                onChange={(event) =>
                                    form.setData(
                                        'delivery_charge_poysha',
                                        Number(event.target.value),
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Free delivery above (poisha)
                            <input
                                type="number"
                                min={0}
                                value={
                                    form.data.free_shipping_threshold_poysha ??
                                    ''
                                }
                                onChange={(event) =>
                                    form.setData(
                                        'free_shipping_threshold_poysha',
                                        event.target.value
                                            ? Number(event.target.value)
                                            : null,
                                    )
                                }
                                placeholder="No threshold"
                                className={inputClass}
                            />
                        </label>
                    </div>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                            className="size-4 accent-[#4b281f]"
                        />
                        Available during checkout
                    </label>
                    <div className="flex justify-end gap-3">
                        <Link
                            href={Admin.ShippingZoneController.index()}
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
                                  ? 'Save zone'
                                  : 'Create zone'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
