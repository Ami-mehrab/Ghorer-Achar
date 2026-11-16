import { Head } from '@inertiajs/react';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Props = {
    stats: {
        products: number;
        pending_orders: number;
        orders: number;
        low_stock_variants: number;
    };
    recent_orders: {
        public_id: string;
        customer_name: string;
        status: string;
        total_poysha: number;
        created_at: string;
    }[];
};

export default function AdminDashboard({
    stats,
    recent_orders: orders,
}: Props) {
    return (
        <AdminLayout>
            <Head title="Store dashboard" />
            <h1 className="text-3xl font-bold">Store dashboard</h1>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Object.entries(stats).map(([label, value]) => (
                    <div key={label} className="rounded-xl border p-5">
                        <p className="text-sm text-muted-foreground capitalize">
                            {label.replaceAll('_', ' ')}
                        </p>
                        <p className="mt-2 text-3xl font-bold">{value}</p>
                    </div>
                ))}
            </div>
            <section className="mt-8 rounded-xl border p-5">
                <h2 className="text-xl font-semibold">Recent orders</h2>
                <div className="mt-4 divide-y">
                    {orders.map((order) => (
                        <div
                            key={order.public_id}
                            className="flex flex-wrap justify-between gap-3 py-3 text-sm"
                        >
                            <span>
                                {order.customer_name} ·{' '}
                                {order.public_id.slice(0, 8).toUpperCase()} ·{' '}
                                {order.status}
                            </span>
                            <strong>{formatPoysha(order.total_poysha)}</strong>
                        </div>
                    ))}
                    {orders.length === 0 && (
                        <p className="py-3 text-muted-foreground">
                            No orders yet.
                        </p>
                    )}
                </div>
            </section>
        </AdminLayout>
    );
}
