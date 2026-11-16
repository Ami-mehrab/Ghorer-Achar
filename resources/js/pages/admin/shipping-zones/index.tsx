import { Head, Link, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Zone = {
    id: number;
    name: string;
    regions: string[];
    delivery_charge_poysha: number;
    free_shipping_threshold_poysha: number | null;
    is_active: boolean;
};
type PaginationLink = { url: string | null; label: string; active: boolean };

export default function ShippingZonesIndex({
    zones,
}: {
    zones: { data: Zone[]; links: PaginationLink[] };
}) {
    const deactivateForm = useForm({});

    function deactivateZone(zone: Zone) {
        const action = zone.is_active ? 'deactivate' : 'delete';

        if (window.confirm(`${action} the ${zone.name} delivery zone?`)) {
            deactivateForm.delete(
                Admin.ShippingZoneController.destroy.url(zone.id),
                { preserveScroll: true },
            );
        }
    }

    return (
        <AdminLayout>
            <Head title="Shipping zones" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Delivery
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Shipping zones
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Set the regions, delivery fee, and free-shipping
                        threshold for each zone.
                    </p>
                </div>
                <Link
                    href={Admin.ShippingZoneController.create()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9]"
                >
                    <Plus aria-hidden="true" className="size-4" />
                    Add zone
                </Link>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(10rem,1fr)_minmax(8rem,0.7fr)_auto] gap-4 bg-[#f1e9db] px-5 py-3 text-xs font-semibold tracking-wide text-[#715e4d] uppercase sm:grid">
                    <span>Delivery zone</span>
                    <span>Regions</span>
                    <span>Charges</span>
                    <span className="text-right">Actions</span>
                </div>
                {zones.data.map((zone) => (
                    <article
                        key={zone.id}
                        className="grid gap-3 border-b border-[#eee5d8] p-4 last:border-b-0 sm:grid-cols-[minmax(0,1.3fr)_minmax(10rem,1fr)_minmax(8rem,0.7fr)_auto] sm:items-center sm:px-5"
                    >
                        <div>
                            <h2 className="font-semibold text-[#34241c]">
                                {zone.name}
                            </h2>
                            <span
                                className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    zone.is_active
                                        ? 'bg-[#e9f0e5] text-[#426444]'
                                        : 'bg-[#f1e9db] text-[#806b58]'
                                }`}
                            >
                                {zone.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        <p className="text-sm text-[#59483a]">
                            {zone.regions.join(', ')}
                        </p>
                        <div className="text-sm">
                            <p>{formatPoysha(zone.delivery_charge_poysha)}</p>
                            <p className="mt-1 text-xs text-[#806b58]">
                                Free over{' '}
                                {zone.free_shipping_threshold_poysha
                                    ? formatPoysha(
                                          zone.free_shipping_threshold_poysha,
                                      )
                                    : 'not set'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 sm:justify-end">
                            <Link
                                href={Admin.ShippingZoneController.edit(
                                    zone.id,
                                )}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#d9cbb8] px-3 text-sm font-medium hover:border-[#a7462b]"
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                Edit
                            </Link>
                            <button
                                type="button"
                                onClick={() => deactivateZone(zone)}
                                disabled={deactivateForm.processing}
                                aria-label={`${zone.is_active ? 'Deactivate' : 'Delete'} ${zone.name}`}
                                className="grid size-9 place-items-center rounded-lg text-[#98513f] hover:bg-[#f8e8e4]"
                            >
                                <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                        </div>
                    </article>
                ))}
                {zones.data.length === 0 && (
                    <p className="p-12 text-center text-sm text-[#806b58]">
                        No delivery zones yet. Add one to enable checkout.
                    </p>
                )}
                <nav
                    aria-label="Shipping zone pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {zones.links.map((link, index) =>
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
