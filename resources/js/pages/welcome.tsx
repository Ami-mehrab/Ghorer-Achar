import { Head, Link } from '@inertiajs/react';
import { home } from '@/routes';

export default function Welcome() {
    return (
        <>
            <Head title="ঘরের আচার" />
            <main className="grid min-h-svh place-items-center bg-[#fffdf7] px-4 py-10 text-[#18392d]">
                <section className="w-full max-w-xl space-y-5 rounded-2xl border border-[#e7dcc6] bg-white p-8 text-center shadow-sm sm:p-12">
                    <p className="font-serif text-3xl font-semibold">
                        ঘরের আচার
                    </p>
                    <h1 className="font-serif text-2xl font-medium sm:text-3xl">
                        ঘরের স্বাদের আচার
                    </h1>
                    <p className="leading-7 text-[#667368]">
                        যত্নে তৈরি বাংলাদেশের ঐতিহ্যবাহী আচারের স্বাদ উপভোগ করুন।
                    </p>
                    <Link
                        href={home()}
                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#18392d] px-6 py-3 font-medium text-white transition-colors hover:bg-[#244b3b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d97724]"
                    >
                        দোকানে প্রবেশ করুন
                    </Link>
                </section>
            </main>
        </>
    );
}
