const statusLabels: Record<string, string> = {
    active: 'সক্রিয়',
    approved: 'অনুমোদিত',
    awaiting_payment: 'পেমেন্টের অপেক্ষায়',
    cancelled: 'বাতিল',
    cash_on_delivery: 'ক্যাশ অন ডেলিভারি',
    confirmed: 'নিশ্চিত',
    delivered: 'ডেলিভারি সম্পন্ন',
    draft: 'খসড়া',
    failed: 'ব্যর্থ',
    inactive: 'নিষ্ক্রিয়',
    paid: 'পরিশোধিত',
    pending: 'অপেক্ষমাণ',
    pending_review: 'পর্যালোচনাধীন',
    processing: 'প্রস্তুত করা হচ্ছে',
    published: 'প্রকাশিত',
    rejected: 'প্রত্যাখ্যাত',
    refunded: 'ফেরত দেওয়া হয়েছে',
    shipped: 'পাঠানো হয়েছে',
    unpaid: 'অপরিশোধিত',
};

const regionLabels: Record<string, string> = {
    Barishal: 'বরিশাল',
    Chattogram: 'চট্টগ্রাম',
    Dhaka: 'ঢাকা',
    Khulna: 'খুলনা',
    Mymensingh: 'ময়মনসিংহ',
    Rajshahi: 'রাজশাহী',
    Rangpur: 'রংপুর',
    Sylhet: 'সিলেট',
    'Inside Dhaka': 'ঢাকার ভেতরে',
    'Outside Dhaka': 'ঢাকার বাইরে',
};

export function bengaliStatus(value: string): string {
    return (
        statusLabels[value.toLowerCase()] ??
        value.replaceAll('_', ' ').replaceAll('-', ' ')
    );
}

export function bengaliRegion(value: string): string {
    return regionLabels[value] ?? value;
}
