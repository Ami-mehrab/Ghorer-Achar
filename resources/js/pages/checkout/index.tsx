import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import CheckoutController from '@/actions/App/Http/Controllers/CheckoutController';
import StorefrontLayout from '@/components/storefront-layout';
import { formatPoysha } from '@/lib/money';
import { catalog } from '@/actions/App/Http/Controllers/StorefrontController';
import {
    storefrontText,
    type StorefrontLocale,
    type StorefrontMessage,
} from '@/lib/storefront-i18n';

type Item = {
    name: string;
    variant: string;
    quantity: number;
    line_total_poysha: number;
};
type Address = {
    id: number;
    label: string | null;
    recipient_name: string;
    phone: string;
    district: string;
    upazila: string;
    area: string;
    postal_code: string | null;
    address: string;
    is_default: boolean;
};

type Zone = {
    id: number;
    name: string;
    regions: string[];
    delivery_charge_poysha: number;
    free_shipping_threshold_poysha: number | null;
};

type CheckoutFields = {
    shipping_zone_id: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_region: string;
    shipping_city: string;
    shipping_area: string;
    shipping_postal_code: string;
    shipping_address: string;
    customer_note: string;
    coupon_code: string;
    payment_method: 'cash_on_delivery';
};

type CheckoutTextField = Exclude<
    keyof CheckoutFields,
    'shipping_zone_id' | 'shipping_region' | 'payment_method'
>;

const textFields: {
    name: CheckoutTextField;
    label: StorefrontMessage;
    type: string;
    required?: boolean;
    autoComplete?: string;
}[] = [
    {
        name: 'customer_name',
        label: 'fullName',
        type: 'text',
        required: true,
        autoComplete: 'name',
    },
    {
        name: 'customer_phone',
        label: 'bangladeshPhone',
        type: 'tel',
        required: true,
        autoComplete: 'tel',
    },
    {
        name: 'customer_email',
        label: 'emailOptional',
        type: 'email',
        autoComplete: 'email',
    },
    {
        name: 'shipping_city',
        label: 'upazila',
        type: 'text',
        required: true,
        autoComplete: 'address-level2',
    },
    {
        name: 'shipping_area',
        label: 'area',
        type: 'text',
        required: true,
        autoComplete: 'address-line2',
    },
    {
        name: 'shipping_postal_code',
        label: 'postalCodeOptional',
        type: 'text',
        autoComplete: 'postal-code',
    },
];

type Props = {
    items: Item[];
    subtotal_poysha: number;
    shipping_zones: Zone[];
    customer: { name: string; email: string; phone: string | null } | null;
    addresses: Address[];
};

export default function CheckoutIndex({
    items,
    subtotal_poysha,
    shipping_zones: zones,
    customer,
    addresses,
}: Props) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: StorefrontMessage) => storefrontText(locale, key);
    const firstZone = zones[0];
    const defaultAddress = addresses.find((address) => address.is_default);
    const defaultZone = zones.find((zone) =>
        zone.regions.includes(defaultAddress?.district ?? ''),
    );
    const [selectedAddressId, setSelectedAddressId] = useState(
        defaultAddress?.id.toString() ?? '',
    );
    const form = useForm<CheckoutFields>({
        shipping_zone_id: defaultZone?.id ?? firstZone?.id ?? 0,
        customer_name: defaultAddress?.recipient_name ?? customer?.name ?? '',
        customer_email: customer?.email ?? '',
        customer_phone: defaultAddress?.phone ?? customer?.phone ?? '',
        shipping_region:
            defaultAddress?.district ??
            defaultZone?.regions[0] ??
            firstZone?.regions[0] ??
            '',
        shipping_city: defaultAddress?.upazila ?? '',
        shipping_area: defaultAddress?.area ?? '',
        shipping_postal_code: defaultAddress?.postal_code ?? '',
        shipping_address: defaultAddress?.address ?? '',
        customer_note: '',
        coupon_code: '',
        payment_method: 'cash_on_delivery',
    });
    const selectedZone = zones.find(
        (zone) => zone.id === form.data.shipping_zone_id,
    );
    const shipping =
        selectedZone &&
        selectedZone.free_shipping_threshold_poysha !== null &&
        subtotal_poysha >= selectedZone.free_shipping_threshold_poysha
            ? 0
            : (selectedZone?.delivery_charge_poysha ?? 0);

    function updateZone(id: number) {
        const zone = zones.find((item) => item.id === id);
        form.setData((data) => ({
            ...data,
            shipping_zone_id: id,
            shipping_region: zone?.regions[0] ?? '',
        }));
    }

    function selectAddress(id: string) {
        setSelectedAddressId(id);
        const address = addresses.find(
            (candidate) => candidate.id.toString() === id,
        );

        if (address === undefined) {
            return;
        }

        const zone = zones.find((candidate) =>
            candidate.regions.includes(address.district),
        );

        form.setData((data) => ({
            ...data,
            shipping_zone_id: zone?.id ?? data.shipping_zone_id,
            customer_name: address.recipient_name,
            customer_phone: address.phone,
            shipping_region: address.district,
            shipping_city: address.upazila,
            shipping_area: address.area,
            shipping_postal_code: address.postal_code ?? '',
            shipping_address: address.address,
        }));
    }

    return (
        <StorefrontLayout>
            <Head title={text('checkout')} />
            <div className="mb-7">
                <Link
                    href={catalog()}
                    className="inline-flex items-center gap-2 text-sm text-[#806b58] hover:text-[#a7462b]"
                >
                    <ArrowLeft size={15} /> {text('continueShopping')}
                </Link>
                <h1 className="mt-4 font-serif text-4xl font-medium sm:text-5xl">
                    {text('almostYours')}
                </h1>
                <p className="mt-2 text-sm text-[#79695a]">
                    {text('checkoutIntro')}
                </p>
            </div>
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_23rem]">
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(CheckoutController.store.url());
                    }}
                    className="rounded-[1.4rem] border border-[#e7ddcd] bg-white/55 p-5 sm:p-8"
                >
                    <div className="mb-6 flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-full bg-[#f1e9db] text-[#a7462b]">
                            <LockKeyhole size={18} />
                        </span>
                        <div>
                            <h2 className="font-serif text-2xl font-semibold">
                                {text('deliveryDetails')}
                            </h2>
                            <p className="mt-1 text-xs text-[#806b58]">
                                {text('privacyFulfillment')}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {addresses.length > 0 && (
                            <label className="grid gap-1.5 text-sm sm:col-span-2">
                                {text('useSavedAddress')}
                                <select
                                    value={selectedAddressId}
                                    onChange={(event) =>
                                        selectAddress(event.target.value)
                                    }
                                    className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3"
                                >
                                    <option value="">
                                        {text('newAddress')}
                                    </option>
                                    {addresses.map((address) => (
                                        <option
                                            key={address.id}
                                            value={address.id}
                                        >
                                            {address.label ||
                                                address.recipient_name}{' '}
                                            · {address.district}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}
                        {textFields.map((field) => (
                            <label
                                key={field.name}
                                className="grid gap-1.5 text-sm"
                            >
                                {text(field.label)}
                                <input
                                    type={field.type}
                                    required={field.required}
                                    autoComplete={field.autoComplete}
                                    value={form.data[field.name]}
                                    onChange={(event) =>
                                        form.setData(
                                            field.name,
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 outline-none focus:border-[#a7462b]"
                                />
                                {form.errors[field.name] && (
                                    <span className="text-xs text-[#a7462b]">
                                        {form.errors[field.name]}
                                    </span>
                                )}
                            </label>
                        ))}
                        <label className="grid gap-1.5 text-sm">
                            {text('deliveryZone')}
                            <select
                                required
                                disabled={zones.length === 0}
                                value={form.data.shipping_zone_id}
                                onChange={(event) =>
                                    updateZone(Number(event.target.value))
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3"
                            >
                                {zones.map((zone) => (
                                    <option key={zone.id} value={zone.id}>
                                        {zone.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm">
                            {text('district')}
                            <select
                                required
                                value={form.data.shipping_region}
                                onChange={(event) =>
                                    form.setData(
                                        'shipping_region',
                                        event.target.value,
                                    )
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3"
                            >
                                {(selectedZone?.regions ?? []).map((region) => (
                                    <option key={region}>{region}</option>
                                ))}
                            </select>
                            {form.errors.shipping_region && (
                                <span className="text-xs text-[#a7462b]">
                                    {form.errors.shipping_region}
                                </span>
                            )}
                        </label>
                        <label className="grid gap-1.5 text-sm sm:col-span-2">
                            {text('deliveryAddress')}
                            <textarea
                                required
                                rows={3}
                                value={form.data.shipping_address}
                                onChange={(event) =>
                                    form.setData(
                                        'shipping_address',
                                        event.target.value,
                                    )
                                }
                                placeholder={text('addressPlaceholder')}
                                className="resize-y rounded-lg border border-[#ded2c0] bg-[#fffdf8] p-3 outline-none focus:border-[#a7462b]"
                            />
                            {form.errors.shipping_address && (
                                <span className="text-xs text-[#a7462b]">
                                    {form.errors.shipping_address}
                                </span>
                            )}
                        </label>
                        <label className="grid gap-1.5 text-sm sm:col-span-2">
                            {text('noteForKitchen')}
                            <textarea
                                rows={2}
                                value={form.data.customer_note}
                                onChange={(event) =>
                                    form.setData(
                                        'customer_note',
                                        event.target.value,
                                    )
                                }
                                className="resize-y rounded-lg border border-[#ded2c0] bg-[#fffdf8] p-3 outline-none focus:border-[#a7462b]"
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm sm:col-span-2">
                            {text('couponCode')}
                            <input
                                value={form.data.coupon_code}
                                onChange={(event) =>
                                    form.setData(
                                        'coupon_code',
                                        event.target.value.toUpperCase(),
                                    )
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 outline-none focus:border-[#a7462b]"
                            />
                            {form.errors.coupon_code && (
                                <span className="text-xs text-[#a7462b]">
                                    {form.errors.coupon_code}
                                </span>
                            )}
                        </label>
                    </div>

                    <div className="mt-6 rounded-xl bg-[#f1e9db] p-4">
                        <p className="text-sm font-semibold">
                            {text('cashOnDelivery')}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#79695a]">
                            {text('payCashArrives')}{' '}
                            {text('onlinePaymentDisabled')}
                        </p>
                    </div>
                    {Object.entries(form.errors).find(
                        ([key]) => key === 'items',
                    )?.[1] && (
                        <p role="alert" className="mt-4 text-sm text-[#a7462b]">
                            {
                                Object.entries(form.errors).find(
                                    ([key]) => key === 'items',
                                )?.[1]
                            }
                        </p>
                    )}
                    {zones.length === 0 && (
                        <p className="mt-4 text-sm text-[#a7462b]">
                            {text('deliveryZonesUnavailable')}
                        </p>
                    )}
                    <button
                        disabled={form.processing || zones.length === 0}
                        className="mt-6 min-h-12 w-full rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {form.processing
                            ? text('placingOrder')
                            : text('placeOrder')}
                    </button>
                </form>

                <aside className="h-fit rounded-[1.4rem] bg-[#efe6d7] p-5 sm:p-6">
                    <h2 className="font-serif text-2xl font-semibold">
                        {text('yourBag')}
                    </h2>
                    <div className="mt-4 divide-y divide-[#dfd2c0]">
                        {items.map((item, index) => (
                            <div
                                key={`${item.name}-${index}`}
                                className="flex justify-between gap-3 py-4 text-sm"
                            >
                                <span className="leading-6">
                                    {item.name}
                                    <span className="block text-xs text-[#806b58]">
                                        {item.variant} · {text('qty')}{' '}
                                        {item.quantity}
                                    </span>
                                </span>
                                <strong className="shrink-0">
                                    {formatPoysha(item.line_total_poysha)}
                                </strong>
                            </div>
                        ))}
                    </div>
                    <div className="mt-2 space-y-3 border-t border-[#dfd2c0] pt-4 text-sm">
                        <div className="flex justify-between">
                            <span className="text-[#79695a]">
                                {text('subtotal')}
                            </span>
                            <span>{formatPoysha(subtotal_poysha)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[#79695a]">
                                {text('delivery')}
                            </span>
                            <span>{formatPoysha(shipping)}</span>
                        </div>
                        <div className="flex justify-between border-t border-[#dfd2c0] pt-3 text-base font-semibold">
                            <span>{text('totalBeforeCoupon')}</span>
                            <span>
                                {formatPoysha(subtotal_poysha + shipping)}
                            </span>
                        </div>
                    </div>
                    <p className="mt-4 text-xs leading-5 text-[#806b58]">
                        {text('checkoutDeliveryNote')}
                    </p>
                </aside>
            </div>
        </StorefrontLayout>
    );
}
