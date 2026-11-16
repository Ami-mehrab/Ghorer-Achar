import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { formatPoysha } from '@/lib/money';

type Order = {
    public_id: string;
    status: string;
    payment_method: string;
    payment_status: string;
    customer_name: string;
    customer_email: string | null;
    customer_phone: string;
    shipping_region: string;
    shipping_city: string;
    shipping_postal_code: string | null;
    shipping_address: string;
    subtotal_poysha: number;
    discount_poysha: number;
    shipping_poysha: number;
    total_poysha: number;
    created_at: string | null;
    items: {
        product_name: string;
        variant_name: string;
        sku: string;
        quantity: number;
        unit_price_poysha: number;
        line_total_poysha: number;
    }[];
};

export default function OrderInvoice({ order }: { order: Order }) {
    return (
        <main className="min-h-screen bg-white px-5 py-8 text-[#34241c] sm:px-10 print:px-0 print:py-0">
            <Head title={`Invoice ${order.public_id.slice(0, 8)}`} />
            <div className="mx-auto max-w-3xl">
                <div className="flex items-start justify-between gap-4 border-b border-[#e4dac9] pb-6">
                    <div>
                        <p className="font-serif text-2xl font-semibold">
                            ঘরের আচার
                        </p>
                        <p className="mt-1 text-sm text-[#806b58]">
                            Homemade achar · Bangladesh
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-full bg-[#4b281f] px-4 py-2 text-sm font-semibold text-white print:hidden"
                    >
                        <Printer size={15} /> Print
                    </button>
                </div>
                <div className="mt-7 flex flex-wrap justify-between gap-5">
                    <div>
                        <p className="text-xs tracking-[0.15em] text-[#806b58] uppercase">
                            Invoice
                        </p>
                        <h1 className="mt-2 font-mono text-lg font-semibold">
                            {order.public_id}
                        </h1>
                        <p className="mt-2 text-sm text-[#806b58]">
                            {order.created_at
                                ? new Date(
                                      order.created_at,
                                  ).toLocaleDateString()
                                : ''}
                        </p>
                    </div>
                    <div className="text-right text-sm">
                        <p className="font-semibold">{order.customer_name}</p>
                        <p className="mt-1 text-[#806b58]">
                            {order.customer_phone}
                            {order.customer_email && (
                                <>
                                    <br />
                                    {order.customer_email}
                                </>
                            )}
                        </p>
                        <p className="mt-2 leading-6 whitespace-pre-line text-[#806b58]">
                            {order.shipping_address}
                            {'\n'}
                            {order.shipping_city}, {order.shipping_region}
                            {order.shipping_postal_code
                                ? ` ${order.shipping_postal_code}`
                                : ''}
                        </p>
                    </div>
                </div>
                <table className="mt-8 w-full text-left text-sm">
                    <thead className="border-y border-[#e4dac9] text-xs text-[#806b58] uppercase">
                        <tr>
                            <th className="py-3">Item</th>
                            <th className="py-3 text-right">Qty</th>
                            <th className="py-3 text-right">Unit price</th>
                            <th className="py-3 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee5d8]">
                        {order.items.map((item, index) => (
                            <tr key={`${item.sku}-${index}`}>
                                <td className="py-4">
                                    <strong>{item.product_name}</strong>
                                    <span className="mt-1 block text-xs text-[#806b58]">
                                        {item.variant_name} · {item.sku}
                                    </span>
                                </td>
                                <td className="py-4 text-right">
                                    {item.quantity}
                                </td>
                                <td className="py-4 text-right">
                                    {formatPoysha(item.unit_price_poysha)}
                                </td>
                                <td className="py-4 text-right font-medium">
                                    {formatPoysha(item.line_total_poysha)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="mt-5 ml-auto grid max-w-xs gap-2 text-sm">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPoysha(order.subtotal_poysha)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Discount</span>
                        <span>-{formatPoysha(order.discount_poysha)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Delivery</span>
                        <span>{formatPoysha(order.shipping_poysha)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#e4dac9] pt-3 text-base font-semibold">
                        <span>Total</span>
                        <span>{formatPoysha(order.total_poysha)}</span>
                    </div>
                </div>
                <p className="mt-8 border-t border-[#e4dac9] pt-4 text-sm text-[#806b58] capitalize">
                    {order.payment_method.replaceAll('_', ' ')} ·{' '}
                    {order.payment_status} · Order {order.status}
                </p>
            </div>
        </main>
    );
}
