import { Head, usePage } from '@inertiajs/react';
import StorefrontLayout from '@/components/storefront-layout';
import type { StorefrontLocale } from '@/lib/storefront-i18n';

const policy = {
    bn: {
        title: 'গোপনীয়তা নীতি',
        updated: 'সর্বশেষ হালনাগাদ: নভেম্বর ২০২৬',
        introduction:
            'ঘরের আচার থেকে অর্ডার করার সময় আপনার আস্থাকে আমরা সম্মান করি। এই নীতিতে কোন তথ্য কেন ব্যবহার করি তা ব্যাখ্যা করা হয়েছে।',
        sections: [
            {
                title: 'আমরা যে তথ্য সংগ্রহ করি',
                body: 'অর্ডার প্রস্তুত ও পৌঁছে দিতে প্রয়োজনীয় তথ্য—যেমন নাম, ফোন নম্বর, দিলে ইমেইল ঠিকানা এবং ডেলিভারির ঠিকানা—আমরা সংগ্রহ করি। আপনি যোগাযোগ করলে বার্তায় দেওয়া তথ্যও আমরা পাই।',
            },
            {
                title: 'তথ্য কীভাবে ব্যবহার করি',
                body: 'কেনাকাটা প্রক্রিয়াকরণ, ডেলিভারি আয়োজন, প্রশ্নের উত্তর, দোকানের কার্যক্রম পরিচালনা এবং আইনি দায়িত্ব পালনে অর্ডার ও যোগাযোগের তথ্য ব্যবহার করি। আপনার ব্যক্তিগত তথ্য আমরা বিক্রি করি না।',
            },
            {
                title: 'তথ্য ভাগাভাগি ও সংরক্ষণ',
                body: 'দোকান পরিচালনা বা অর্ডার পৌঁছে দিতে সহায়তাকারী সেবাদাতাদের সঙ্গে শুধু প্রয়োজনীয় তথ্য ভাগ করি। এসব উদ্দেশ্য ও প্রযোজ্য আইনি প্রয়োজন যতদিন রেকর্ড রাখা দরকার, ততদিন সংরক্ষণ করি।',
            },
            {
                title: 'আপনার পছন্দ ও নিরাপত্তা',
                body: 'অর্ডার-সম্পর্কিত ব্যক্তিগত তথ্য জানতে বা সংশোধন করতে আমাদের সঙ্গে যোগাযোগ করতে পারেন। আমরা যুক্তিসংগত সুরক্ষা ব্যবস্থা ব্যবহার করি, তবে কোনো অনলাইন সেবা সম্পূর্ণ নিরাপত্তার নিশ্চয়তা দিতে পারে না।',
            },
            {
                title: 'কুকি ও হালনাগাদ',
                body: 'ব্যাগে পণ্য রাখা সহ জরুরি সুবিধার জন্য সাইট কুকি ও সেশন স্টোরেজ ব্যবহার করে। দোকানের পরিবর্তনের সঙ্গে এই নীতি হালনাগাদ হতে পারে; সর্বশেষ সংস্করণ এই পাতায় থাকবে।',
            },
        ],
    },
    en: {
        title: 'Privacy policy',
        updated: 'Last updated November 2026',
        introduction:
            'We respect the trust you place in ঘরের আচার when you order from us. This policy explains what information we use and why.',
        sections: [
            {
                title: 'Information we collect',
                body: 'When you place an order, we collect the details needed to prepare and deliver it, such as your name, phone number, email address if provided, and delivery address. If you contact us, we receive the information you include in your message.',
            },
            {
                title: 'How we use information',
                body: 'We use order and contact details to process purchases, arrange delivery, respond to questions, maintain store operations, and meet legal obligations. We do not sell your personal information.',
            },
            {
                title: 'Sharing and retention',
                body: 'We share only the information needed with service providers who help operate the store or deliver an order. We retain records for as long as needed for these purposes and applicable legal requirements.',
            },
            {
                title: 'Your choices and security',
                body: 'You may contact us to ask about or correct personal information associated with an order. We use reasonable safeguards, but no online service can guarantee absolute security.',
            },
            {
                title: 'Cookies and updates',
                body: 'The site uses cookies and session storage for essential features such as keeping your cart available. We may update this notice as the store changes; the current version will be posted on this page.',
            },
        ],
    },
};

export default function PrivacyPage() {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const copy = policy[locale];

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
