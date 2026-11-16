import { Head, useForm, usePage } from '@inertiajs/react';
import { PackageSearch } from 'lucide-react';
import OrderTrackingController from '@/actions/App/Http/Controllers/OrderTrackingController';
import StorefrontLayout from '@/components/storefront-layout';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

export default function OrderTrackingPage() {
    const form = useForm({ order_id: '', customer_phone: '' });
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    return (
        <StorefrontLayout>
            <Head title={text('trackOrder')}>
                <meta
                    name="description"
                    content="Check the status of your ঘরের আচার order using your order reference and phone number."
                />
            </Head>
            <div className="mx-auto max-w-2xl">
                <div className="rounded-[1.5rem] bg-[#efe6d7] p-6 sm:p-10">
                    <span className="grid size-12 place-items-center rounded-full bg-[#fff8e9] text-[#a7462b]">
                        <PackageSearch size={22} />
                    </span>
                    <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('trackingEyebrow')}
                    </p>
                    <h1 className="mt-2 font-serif text-4xl font-medium">
                        {text('trackOrder')}
                    </h1>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-[#79695a]">
                        {text('trackingIntro')}
                    </p>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(OrderTrackingController.store.url());
                        }}
                        className="mt-7 grid gap-4"
                    >
                        <label className="grid gap-1.5 text-sm">
                            {text('orderReference')}
                            <input
                                required
                                autoComplete="off"
                                value={form.data.order_id}
                                onChange={(event) =>
                                    form.setData('order_id', event.target.value)
                                }
                                placeholder={text('orderReferencePlaceholder')}
                                className="h-12 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 outline-none focus:border-[#a7462b]"
                            />
                            {form.errors.order_id && (
                                <span className="text-xs text-[#a7462b]">
                                    {form.errors.order_id}
                                </span>
                            )}
                        </label>
                        <label className="grid gap-1.5 text-sm">
                            {text('phoneNumber')}
                            <input
                                required
                                type="tel"
                                autoComplete="tel"
                                value={form.data.customer_phone}
                                onChange={(event) =>
                                    form.setData(
                                        'customer_phone',
                                        event.target.value,
                                    )
                                }
                                placeholder="01XXXXXXXXX"
                                className="h-12 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 outline-none focus:border-[#a7462b]"
                            />
                        </label>
                        <button
                            disabled={form.processing}
                            className="min-h-12 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b] disabled:opacity-50"
                        >
                            {form.processing
                                ? text('checking')
                                : text('findMyOrder')}
                        </button>
                    </form>
                </div>
            </div>
        </StorefrontLayout>
    );
}
