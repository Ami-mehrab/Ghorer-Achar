import { Head, Link } from '@inertiajs/react';
import CustomerLayout from '@/components/customer-layout';
import { formatPoysha } from '@/lib/money';
import customer from '@/routes/customer';

type Order = {
    public_id: string;
    status: string;
    total_poysha: number;
    created_at: string;
    items_count: number;
};

export default function OrdersIndex({ orders }: { orders: { data: Order[] } }) {
    return (
        <CustomerLayout>
            <Head title="My orders" />
            <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                Your account
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold">
                My orders
            </h1>
            {orders.data.length === 0 ? (
                <p className="mt-6 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-8 text-center text-[#806b58]">
                    You have not placed any orders yet.
                </p>
            ) : (
                <div className="mt-6 space-y-3">
                    {orders.data.map((order) => (
                        <Link
                            key={order.public_id}
                            href={customer.orders.show(order.public_id)}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 transition-shadow hover:shadow-md"
                        >
                            <div>
                                <p className="font-semibold">
                                    Order{' '}
                                    {order.public_id.slice(0, 8).toUpperCase()}
                                </p>
                                <p className="mt-1 text-sm capitalize text-[#806b58]">
                                    {new Date(
                                        order.created_at,
                                    ).toLocaleDateString()}{' '}
                                    · {order.items_count} items ·{' '}
                                    {order.status.replaceAll('_', ' ')}
                                </p>
                            </div>
                            <strong>{formatPoysha(order.total_poysha)}</strong>
                        </Link>
                    ))}
                </div>
            )}
        </CustomerLayout>
    );
}
