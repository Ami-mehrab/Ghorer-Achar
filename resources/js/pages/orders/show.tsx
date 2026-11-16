import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Check, PackageCheck } from 'lucide-react';
import OrderController from '@/actions/App/Http/Controllers/OrderController';
import StorefrontLayout from '@/components/storefront-layout';
import { formatPoysha } from '@/lib/money';
import { show as trackingRoute } from '@/actions/App/Http/Controllers/OrderTrackingController';
import { home } from '@/routes';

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

export default function OrderShow({ order }: { order: Order }) {
    const cancel = useForm({});

    return (
        <StorefrontLayout>
            <Head title={`Order ${order.public_id.slice(0, 8)}`} />
            <div className="mx-auto max-w-4xl">
                <section className="rounded-[1.5rem] bg-[#efe6d7] px-6 py-10 text-center sm:px-10">
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#fff8e9] text-[#65814a]">
                        <Check size={26} />
                    </span>
                    <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Order received
                    </p>
                    <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
                        Thank you, {order.customer_name}.
                    </h1>
                    <p className="mt-3 text-sm text-[#79695a]">
                        Your order is in good hands. Keep this reference for
                        updates.
                    </p>
                    <p className="mt-5 inline-flex rounded-full bg-[#fff8e9] px-4 py-2 font-mono text-xs text-[#4b281f]">
                        {order.public_id}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <Link
                            href={trackingRoute()}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9] hover:bg-[#a7462b]"
                        >
                            Track order <ArrowRight size={15} />
                        </Link>
                        <Link
                            href={home()}
                            className="inline-flex min-h-11 items-center rounded-full border border-[#cdbda8] px-5 text-sm font-semibold"
                        >
                            Keep shopping
                        </Link>
                    </div>
                </section>

                <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_21rem]">
                    <section className="rounded-[1.35rem] border border-[#e7ddcd] bg-white/55 p-5 sm:p-7">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <span className="inline-flex items-center gap-2 text-[#a7462b]">
                                    <PackageCheck size={18} />
                                    <h2 className="font-serif text-2xl font-semibold text-[#34241c]">
                                        In your order
                                    </h2>
                                </span>
                                <p className="mt-2 text-xs capitalize text-[#806b58]">
                                    Current status: {order.status.replaceAll('_', ' ')}
                                </p>
                            </div>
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
                        <div className="mt-5 divide-y divide-[#e7ddcd]">
                            {order.items.map((item, index) => (
                                <div
                                    key={`${item.product_name}-${index}`}
                                    className="flex justify-between gap-4 py-4 text-sm"
                                >
                                    <span>
                                        {item.product_name}
                                        <span className="block mt-1 text-xs text-[#806b58]">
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
                    <aside className="h-fit rounded-[1.35rem] bg-[#efe6d7] p-5 sm:p-6">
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
            </div>
        </StorefrontLayout>
    );
}
