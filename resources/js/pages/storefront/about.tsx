import { Head, usePage } from '@inertiajs/react';
import { Heart, Leaf, Sparkles } from 'lucide-react';
import StorefrontLayout from '@/components/storefront-layout';
import type { StorefrontLocale } from '@/lib/storefront-i18n';

const story = {
    bn: {
        title: 'আমাদের গল্প',
        description: 'ঘরের আচার ও বাংলাদেশের পরিচিত স্বাদের প্রতি আমাদের ভালোবাসার গল্প।',
        eyebrow: 'আমাদের সম্পর্কে',
        headline: 'কিছু স্বাদ যেন ঘরে ফেরার অনুভূতি।',
        introduction:
            'ঘরের আচার তৈরি হয়েছে ঘরে বানানো আচারের সহজ ভালোবাসা থেকে—যে আচার সাধারণ খাবারকেও একটু বিশেষ করে তোলে। সেই পরিচিত আনন্দ বাংলাদেশের নানা টেবিলে পৌঁছে দিতে চাই আমরা।',
        pointOfView: 'আমাদের ভাবনা',
        table: 'ছোট্ট এক জার, যা সবাইকে টেবিলে আনে।',
        paragraphs: [
            'খাবারের সঙ্গে জড়িয়ে থাকে স্মৃতি। গরম ভাতের পাশে এক চামচ টক-ঝাল আচার আমাদের পরিচিত রান্নাঘর, পরিবারের মিলন আর ঘরের আরামের কথা মনে করিয়ে দিতে পারে।',
            'সেই অনুভূতিই আমরা ভাগ করে নিতে চাই। আমাদের আয়োজনে আছে বাংলাদেশের ঘরোয়া আচার—পরিচিত স্বাদ, যত্নের প্রস্তুতি, আর প্রতিদিনের কিংবা বিশেষ খাবারের সঙ্গী।',
            'আমাদের টেবিলে আপনাকে পেয়ে ভালো লাগছে। আশা করি, আপনার পছন্দের একটি জার খুঁজে পাবেন।',
        ],
        values: [
            {
                icon: Heart,
                title: 'যত্নে তৈরি',
                copy: 'প্রতিটি জার শুরু হয় ধৈর্য, মনোযোগ ও ভালো খাবারের প্রাপ্য যত্ন দিয়ে।',
            },
            {
                icon: Leaf,
                title: 'ঘরের স্বাদ',
                copy: 'আচার টেবিলের পরিচিত সঙ্গী—প্রাণবন্ত, উদার আর চেনা স্বাদে ভরা।',
            },
            {
                icon: Sparkles,
                title: 'ছোট ব্যাচে',
                copy: 'আমরা বিশ্বাস করি, ভালো জিনিস যত্নে তৈরি হয় এবং প্রিয়জনের সঙ্গে ভাগ করে খাওয়া হয়।',
            },
        ],
    },
    en: {
        title: 'Our story',
        description:
            'Meet the heart behind ঘরের আচার and our love for homemade Bangladeshi achar.',
        eyebrow: 'A little about us',
        headline: 'Some flavors feel like coming home.',
        introduction:
            'ঘরের আচার is built around a simple love: the homemade achar that makes an ordinary meal feel a little more special. We bring that familiar joy to tables across Bangladesh.',
        pointOfView: 'Our point of view',
        table: 'The little jar that brings everyone to the table.',
        paragraphs: [
            'Food has a way of holding memories. A bright, tangy spoonful beside a warm meal can take you back to familiar kitchens, family gatherings, and the comfort of home.',
            'That is the feeling we want to share. Our collection celebrates homemade Bangladeshi achar: generous flavor, thoughtful preparation, and a place at everyday meals as well as special ones.',
            'We are glad you found your way to our table. We hope you find a jar that feels like yours.',
        ],
        values: [
            {
                icon: Heart,
                title: 'Made with care',
                copy: 'Every jar begins with patience, attention, and the kind of care that good food deserves.',
            },
            {
                icon: Leaf,
                title: 'Rooted in home',
                copy: 'Achar belongs at the center of the table: bright, generous, and full of familiar flavor.',
            },
            {
                icon: Sparkles,
                title: 'Small batches',
                copy: 'We believe the best things are made thoughtfully and shared with the people you love.',
            },
        ],
    },
};

export default function AboutPage() {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const copy = story[locale];

    return (
        <StorefrontLayout>
            <Head title={copy.title}>
                <meta name="description" content={copy.description} />
            </Head>
            <section className="relative overflow-hidden rounded-[1.75rem] bg-[#4b281f] px-6 py-16 text-[#fff8e9] sm:px-12 sm:py-24">
                <div className="absolute -top-20 -right-10 size-72 rounded-full bg-[#a7462b]/50 blur-3xl" />
                <div className="relative max-w-3xl">
                    <p className="text-xs font-semibold tracking-[0.2em] text-[#efc46d] uppercase">
                        {copy.eyebrow}
                    </p>
                    <h1 className="mt-4 font-serif text-5xl leading-tight font-medium sm:text-6xl">
                        {copy.headline}
                    </h1>
                    <p className="mt-6 max-w-2xl text-base leading-7 text-[#f4e7d2]/85 sm:text-lg">
                        {copy.introduction}
                    </p>
                </div>
            </section>

            <section className="grid gap-8 py-14 md:grid-cols-[1fr_1.2fr] md:gap-16 md:py-20">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {copy.pointOfView}
                    </p>
                    <h2 className="mt-3 font-serif text-3xl leading-tight font-medium sm:text-4xl">
                        {copy.table}
                    </h2>
                </div>
                <div className="space-y-5 leading-7 text-[#79695a]">
                    {copy.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                    ))}
                </div>
            </section>

            <section className="grid gap-4 border-t border-[#e7ddcd] py-12 md:grid-cols-3">
                {copy.values.map(({ icon: Icon, title, copy: valueCopy }) => (
                    <article
                        key={title}
                        className="rounded-2xl bg-[#f1e9db] p-6"
                    >
                        <span className="grid size-11 place-items-center rounded-full bg-[#fff8e9] text-[#a7462b]">
                            <Icon size={20} aria-hidden="true" />
                        </span>
                        <h3 className="mt-5 font-serif text-2xl font-semibold">
                            {title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-[#79695a]">
                            {valueCopy}
                        </p>
                    </article>
                ))}
            </section>
        </StorefrontLayout>
    );
}
