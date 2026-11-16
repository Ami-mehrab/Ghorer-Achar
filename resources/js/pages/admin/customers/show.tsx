import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Customer = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    created_at: string | null;
    addresses: {
        label: string | null;
        recipient_name: string;
        phone: string;
        district: string;
        upazila: string;
        area: string;
        postal_code: string | null;
        address: string;
        is_default: boolean;
    }[];
    orders: {
        public_id: string;
        status: string;
        payment_status: string;
        total_poysha: number;
        created_at: string | null;
    }[];
};

export default function CustomerShow({ customer }: { customer: Customer }) {
    return (
        <AdminLayout>
            <Head title={`Customer · ${customer.name}`} />
            <Link
                href={Admin.CustomerController.index()}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b]"
            >
                <ArrowLeft size={15} /> Customers
            </Link>
            <div className="mt-5 rounded-2xl bg-[#4b281f] p-6 text-[#fff8e9] sm:p-8">
                <p className="text-xs tracking-[0.18em] text-[#e2bd82] uppercase">
                    Customer profile
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold">
                    {customer.name}
                </h1>
                <p className="mt-2 text-sm text-[#ddcabb]">
                    {customer.email} · {customer.phone || 'No phone saved'}
                </p>
            </div>
            <div className="mt-7 grid gap-7 xl:grid-cols-[1fr_21rem]">
                <section>
                    <h2 className="font-serif text-2xl font-semibold">
                        Order history
                    </h2>
                    <div className="mt-4 divide-y divide-[#e4dac9] overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                        {customer.orders.map((order) => (
                            <Link
                                key={order.public_id}
                                href={Admin.OrderController.show(
                                    order.public_id,
                                )}
                                className="flex flex-wrap justify-between gap-3 p-4 text-sm hover:bg-[#f7f3ea]"
                            >
                                <span>
                                    <strong className="block">
                                        {order.public_id}
                                    </strong>
                                    <span className="mt-1 block capitalize text-[#806b58]">
                                        {order.status.replaceAll('_', ' ')} ·{' '}
                                        {order.payment_status}
                                    </span>
                                </span>
                                <strong>{formatPoysha(order.total_poysha)}</strong>
                            </Link>
                        ))}
                        {customer.orders.length === 0 && (
                            <p className="p-5 text-sm text-[#806b58]">
                                No orders yet.
                            </p>
                        )}
                    </div>
                </section>
                <section>
                    <h2 className="font-serif text-2xl font-semibold">
                        Saved addresses
                    </h2>
                    <div className="mt-4 grid gap-3">
                        {customer.addresses.map((address, index) => (
                            <div
                                key={`${address.label}-${index}`}
                                className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-4 text-sm"
                            >
                                <p className="flex items-center gap-2 font-semibold">
                                    <MapPin
                                        size={16}
                                        className="text-[#a7462b]"
                                    />
                                    {address.label || address.recipient_name}
                                </p>
                                <p className="mt-2 leading-6 text-[#806b58]">
                                    {address.address}
                                    <br />
                                    {address.area}, {address.upazila},{' '}
                                    {address.district}
                                    <br />
                                    {address.phone}
                                </p>
                            </div>
                        ))}
                        {customer.addresses.length === 0 && (
                            <p className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-4 text-sm text-[#806b58]">
                                No saved addresses.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
