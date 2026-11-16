import { Head, usePage } from '@inertiajs/react';
import StorefrontLayout from '@/components/storefront-layout';
import type { StorefrontLocale } from '@/lib/storefront-i18n';

const terms = {
    bn: {
        title: 'সেবার শর্তাবলি',
        updated: 'সর্বশেষ হালনাগাদ: নভেম্বর ২০২৬',
        introduction:
            'ঘরের আচার ব্রাউজ বা অর্ডার করার ক্ষেত্রে এই শর্তাবলি প্রযোজ্য। দোকানটি ব্যবহার করলে নিচের শর্তগুলোতে সম্মতি জানান।',
        sections: [
            {
                title: 'অর্ডার ও প্রাপ্যতা',
                body: 'পণ্যের প্রাপ্যতা, ভ্যারিয়েন্ট ও মূল্য সংশ্লিষ্ট পণ্যের পাতায় দেখানো হয় এবং পরিবর্তিত হতে পারে। অর্ডার স্টক থাকা ও নিশ্চিতকরণের ওপর নির্ভরশীল। অর্ডারটি যেভাবে দেওয়া হয়েছে সেভাবে পূরণ করা সম্ভব না হলে আমরা যোগাযোগ করব।',
            },
            {
                title: 'মূল্য ও পেমেন্ট',
                body: 'মূল্য বাংলাদেশি টাকায় দেখানো হয়। ডেলিভারি খরচ ও প্রযোজ্য ছাড় অর্ডার দেওয়ার আগে চেকআউটে দেখানো হয়। বর্তমানে ক্যাশ অন ডেলিভারি পেমেন্ট পদ্ধতি হিসেবে চালু আছে।',
            },
            {
                title: 'ডেলিভারির তথ্য',
                body: 'সঠিক ফোন নম্বর ও ডেলিভারির ঠিকানা দেওয়ার দায়িত্ব আপনার। চেকআউটে দেখানো সক্রিয় ডেলিভারি জোন অনুযায়ী জেলা ও ডেলিভারি খরচ নির্ধারিত হয়।',
            },
            {
                title: 'বাতিল ও প্রশ্ন',
                body: 'অর্ডারের বিবরণে বাতিলের যোগ্যতা থাকলে বাতিলের অনুরোধ জানাতে পারেন। অর্ডার বা পণ্য নিয়ে সহায়তার জন্য যোগাযোগ পাতায় দেওয়া তথ্য ব্যবহার করে আমাদের সঙ্গে যোগাযোগ করুন।',
            },
            {
                title: 'সাইটের বিষয়বস্তু ও পরিবর্তন',
                body: 'ওয়েবসাইট ও এর বিষয়বস্তু কেনাকাটা ও তথ্যের উদ্দেশ্যে দেওয়া হয়েছে। প্রযোজ্য আইন মেনে দোকানের বিকাশের সঙ্গে পণ্য, সুবিধা বা এই শর্তাবলি হালনাগাদ হতে পারে।',
            },
        ],
    },
    en: {
        title: 'Terms of service',
        updated: 'Last updated November 2026',
        introduction:
            'These terms apply when you browse or place an order with ঘরের আচার. By using the store, you agree to the terms below.',
        sections: [
            {
                title: 'Orders and availability',
                body: 'Product availability, variants, and prices are shown on the relevant product page and may change. An order is subject to stock availability and confirmation. We will contact you if we cannot fulfill an order as placed.',
            },
            {
                title: 'Prices and payment',
                body: 'Prices are shown in Bangladeshi taka. Delivery charges and any applicable discounts are shown during checkout before you place the order. Cash on delivery is the payment method currently available.',
            },
            {
                title: 'Delivery details',
                body: 'You are responsible for providing an accurate phone number and delivery address. Available districts and delivery charges are determined by the active delivery zones displayed at checkout.',
            },
            {
                title: 'Cancellations and questions',
                body: 'You may request cancellation while an order is eligible for cancellation in your order details. For help with an order or a product, contact us using the details on our Contact page.',
            },
            {
                title: 'Site content and changes',
                body: 'The website and its content are provided for shopping and informational purposes. We may update products, features, or these terms as the store evolves, subject to applicable law.',
            },
        ],
    },
};

export default function TermsPage() {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const copy = terms[locale];

    return (
        <StorefrontLayout>
            <Head title={copy.title} />
            <div className="mx-auto max-w-3xl">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                    {locale === 'bn' ? 'গুরুত্বপূর্ণ তথ্য' : 'The fine print'}
                </p>
                <h1 className="mt-3 font-serif text-5xl font-medium">
                    {copy.title}
                </h1>
                <p className="mt-4 text-sm text-[#806b58]">{copy.updated}</p>
                <p className="mt-7 leading-7 text-[#79695a]">
                    {copy.introduction}
                </p>
                <div className="mt-8 divide-y divide-[#e7ddcd]">
                    {copy.sections.map((section) => (
                        <section key={section.title} className="py-6">
                            <h2 className="font-serif text-2xl font-semibold">
                                {section.title}
                            </h2>
                            <p className="mt-3 leading-7 text-[#79695a]">
                                {section.body}
                            </p>
                        </section>
                    ))}
                </div>
            </div>
        </StorefrontLayout>
    );
}
