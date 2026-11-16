import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check, PackageCheck } from 'lucide-react';
import OrderController from '@/actions/App/Http/Controllers/OrderController';
import CustomerLayout from '@/components/customer-layout';
import { formatPoysha } from '@/lib/money';
import customer from '@/routes/customer';

type Order = {
    public_id: string;
    status: string;
    payment_method: string;
    payment_status: string;
    customer_name: string;
    shipping_region: string;
    shipping_city: string;
    shipping_address: string;
    subtotal_poysha: number;
    discount_poysha: number;
    shipping_poysha: number;
    total_poysha: number;
    can_cancel: boolean;
    items: {
        product_name: string;
        variant_name: string;
        quantity: number;
        line_total_poysha: number;
    }[];
};

export default function CustomerOrderShow({ order }: { order: Order }) {
    const cancel = useForm({});

    return (
        <CustomerLayout>
            <Head title={`Order ${order.public_id.slice(0, 8)}`} />
            <Link
                href={customer.orders.index()}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b]"
            >
                <ArrowLeft size={16} /> All orders
            </Link>
            <section className="mt-5 rounded-[1.5rem] bg-[#efe6d7] px-6 py-8 sm:px-8">
                <span className="grid size-12 place-items-center rounded-full bg-[#fff8e9] text-[#65814a]">
                    <Check size={23} />
                </span>
                <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                    Order details
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold">
                    Order {order.public_id.slice(0, 8).toUpperCase()}
                </h1>
                <p className="mt-2 text-sm capitalize text-[#79695a]">
                    Current status: {order.status.replaceAll('_', ' ')}
                </p>
            </section>

            <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_21rem]">
                <section className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="inline-flex items-center gap-2 font-serif text-2xl font-semibold">
                            <PackageCheck size={20} className="text-[#a7462b]" />
                            Items
                        </h2>
                        {order.can_cancel && (
                            <button
                                disabled={cancel.processing}
                                onClick={() =>
                                    cancel.post(
                                        OrderController.cancel.url(
                                            order.public_id,
                                        ),
                                    )
                                }
                                className="rounded-full border border-[#b74939]/50 px-4 py-2 text-xs font-semibold text-[#a7462b] hover:bg-[#f8e9e3] disabled:opacity-50"
                            >
                                Cancel order
                            </button>
                        )}
                    </div>
                    <div className="mt-4 divide-y divide-[#e7ddcd]">
                        {order.items.map((item, index) => (
                            <div
                                key={`${item.product_name}-${index}`}
                                className="flex justify-between gap-4 py-4 text-sm"
                            >
                                <span>
                                    {item.product_name}
                                    <span className="mt-1 block text-xs text-[#806b58]">
                                        {item.variant_name} · Qty{' '}
                                        {item.quantity}
                                    </span>
                                </span>
                                <strong className="shrink-0">
                                    {formatPoysha(item.line_total_poysha)}
                                </strong>
                            </div>
                        ))}
                    </div>
                </section>
                <aside className="h-fit rounded-2xl bg-[#efe6d7] p-5 sm:p-6">
                    <h2 className="font-serif text-2xl font-semibold">
                        Delivery &amp; payment
                    </h2>
                    <p className="mt-3 text-sm capitalize">
                        {order.payment_method.replaceAll('_', ' ')} ·{' '}
                        {order.payment_status}
                    </p>
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#79695a]">
                        {order.shipping_address}
                        {'\n'}
                        {order.shipping_city}, {order.shipping_region}
                    </p>
                    <div className="mt-5 space-y-3 border-t border-[#dfd2c0] pt-4 text-sm">
                        <div className="flex justify-between">
                            <span className="text-[#79695a]">Subtotal</span>
                            <span>
                                {formatPoysha(order.subtotal_poysha)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[#79695a]">Discount</span>
                            <span>
                                -{formatPoysha(order.discount_poysha)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[#79695a]">Delivery</span>
                            <span>
                                {formatPoysha(order.shipping_poysha)}
                            </span>
                        </div>
                        <div className="flex justify-between border-t border-[#dfd2c0] pt-3 font-semibold">
                            <span>Total</span>
                            <span>{formatPoysha(order.total_poysha)}</span>
                        </div>
                    </div>
                </aside>
            </div>
        </CustomerLayout>
    );
}
