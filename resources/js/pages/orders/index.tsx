import { Head, Link } from '@inertiajs/react';
import OrderController from '@/actions/App/Http/Controllers/OrderController';
import StorefrontLayout from '@/components/storefront-layout';
import { formatPoysha } from '@/lib/money';

type Order = {
    public_id: string;
    status: string;
    total_poysha: number;
    created_at: string;
    items_count: number;
};

export default function OrdersIndex({ orders }: { orders: { data: Order[] } }) {
    return (
        <StorefrontLayout>
            <Head title="My orders" />
            <h1 className="text-3xl font-bold">My orders</h1>
            {orders.data.length === 0 ? (
                <p className="mt-6 rounded-xl border p-8 text-center text-muted-foreground">
                    You have not placed any orders yet.
                </p>
            ) : (
                <div className="mt-6 space-y-3">
                    {orders.data.map((order) => (
                        <Link
                            key={order.public_id}
                            href={OrderController.show(order.public_id)}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-5 hover:bg-muted/50"
                        >
                            <div>
                                <p className="font-semibold">
                                    Order{' '}
                                    {order.public_id.slice(0, 8).toUpperCase()}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {new Date(
                                        order.created_at,
                                    ).toLocaleDateString()}{' '}
                                    · {order.items_count} items · {order.status}
                                </p>
                            </div>
                            <strong>{formatPoysha(order.total_poysha)}</strong>
                        </Link>
                    ))}
                </div>
            )}
        </StorefrontLayout>
    );
}
