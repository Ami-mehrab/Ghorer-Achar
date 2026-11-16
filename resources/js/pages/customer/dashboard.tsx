import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, MapPin, Package } from 'lucide-react';
import CustomerLayout from '@/components/customer-layout';
import { formatPoysha } from '@/lib/money';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';
import { home } from '@/routes';
import customer from '@/routes/customer';

const orderStatusMessages: Record<
    string,
    Parameters<typeof storefrontText>[1]
> = {
    pending: 'orderStatusPending',
    confirmed: 'orderStatusConfirmed',
    processing: 'orderStatusProcessing',
    shipped: 'orderStatusShipped',
    delivered: 'orderStatusDelivered',
    cancelled: 'orderStatusCancelled',
};

type Props = {
    customer: { name: string; email: string; phone: string | null };
    orders: {
        id: number;
        public_id: string;
        status: string;
        payment_status: string;
        total_poysha: number;
        created_at: string;
    }[];
    addresses: {
        id: number;
        label: string | null;
        recipient_name: string;
        district: string;
        upazila: string;
        area: string;
        is_default: boolean;
    }[];
};

export default function CustomerDashboard({
    customer: account,
    orders,
    addresses,
}: Props) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const statusText = (status: string) => {
        const message = orderStatusMessages[status];

        return message ? text(message) : status.replaceAll('_', ' ');
    };
    const orderDate = new Intl.DateTimeFormat(
        locale === 'bn' ? 'bn-BD' : 'en-US',
        { dateStyle: 'medium' },
    );

    return (
        <CustomerLayout>
            <Head title={text('account')} />
            <div className="rounded-[1.5rem] bg-[#4b281f] px-6 py-8 text-[#fff8e9] sm:px-9">
                <p className="text-xs tracking-[0.18em] text-[#e2bd82] uppercase">
                    {text('account')}
                </p>
                <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
                    {text('welcomeBack')}, {account.name}
                </h1>
                <p className="mt-2 text-sm text-[#ddcabb]">
                    {text('accountIntro')}
                </p>
                <p className="mt-2 text-xs text-[#ddcabb]">{account.email}</p>
            </div>

            <section className="mt-8">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-2xl font-semibold">
                        {text('recentOrders')}
                    </h2>
                    <Link
                        href={customer.orders.index()}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#a7462b]"
                    >
                        {text('allOrders')} <ArrowRight size={15} />
                    </Link>
                </div>
                {orders.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-6 text-sm text-[#806b58]">
                        <div className="grid justify-items-center gap-3">
                            <p>{text('noOrdersYet')}</p>
                            <Link
                                href={home()}
                                className="font-semibold text-[#a7462b]"
                            >
                                {text('backToShop')}
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="mt-4 grid gap-3">
                        {orders.map((order) => (
                            <Link
                                key={order.public_id}
                                href={customer.orders.show(order.public_id)}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 transition-shadow hover:shadow-md"
                            >
                                <span className="flex items-center gap-3">
                                    <span className="grid size-10 place-items-center rounded-full bg-[#f3e7d3] text-[#a7462b]">
                                        <Package size={18} />
                                    </span>
                                    <span>
                                        <strong className="block text-sm">
                                            {text('orderNumber')}{' '}
                                            {order.public_id
                                                .slice(0, 8)
                                                .toUpperCase()}
                                        </strong>
                                        <span className="mt-1 block text-xs text-[#806b58] capitalize">
                                            {statusText(order.status)} ·{' '}
                                            {orderDate.format(
                                                new Date(order.created_at),
                                            )}
                                        </span>
                                    </span>
                                </span>
                                <strong>
                                    {formatPoysha(order.total_poysha)}
                                </strong>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            <section className="mt-8">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-2xl font-semibold">
                        {text('savedAddresses')}
                    </h2>
                    <Link
                        href={customer.addresses.index()}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#a7462b]"
                    >
                        {text('manage')} <ArrowRight size={15} />
                    </Link>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {addresses.length === 0 ? (
                        <div className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-6 text-sm text-[#806b58]">
                            {text('noAddressesYet')}
                        </div>
                    ) : (
                        addresses.map((address) => (
                            <div
                                key={address.id}
                                className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5"
                            >
                                <div className="flex items-center gap-2 font-semibold">
                                    <MapPin
                                        size={16}
                                        className="text-[#a7462b]"
                                    />
                                    {address.label || address.recipient_name}
                                    {address.is_default && (
                                        <span className="rounded-full bg-[#edf1e8] px-2 py-1 text-[10px] font-semibold text-[#526a42]">
                                            {text('defaultAddress')}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 text-sm text-[#806b58]">
                                    {address.area}, {address.upazila},{' '}
                                    {address.district}
                                </p>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </CustomerLayout>
    );
}
