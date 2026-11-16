<?php

namespace Database\Seeders;

use App\Models\StoreSetting;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class HomeBannerSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        StoreSetting::query()->updateOrCreate(
            ['key' => 'home_banners'],
            [
                'value' => [
                    [
                        'key' => 'mango-achar',
                        'image' => 'images/banners/aamer-achar.svg',
                        'eyebrow' => [
                            'bn' => 'বাংলার আমের স্বাদ',
                            'en' => 'A taste of Bengal’s mango season',
                        ],
                        'headline' => [
                            'bn' => 'মিষ্টি-ঝাল আমের',
                            'en' => 'Sweet, tangy mango',
                        ],
                        'emphasis' => [
                            'bn' => 'আচার',
                            'en' => 'achar',
                        ],
                        'description' => [
                            'bn' => 'কাঁচা আমের টক আর সুগন্ধি মসলায় তৈরি পরিচিত ঘরোয়া স্বাদ।',
                            'en' => 'Bright green mango, warming spices, and the familiar taste of home.',
                        ],
                        'cta' => [
                            'bn' => 'আমের আচার দেখুন',
                            'en' => 'Shop mango achar',
                        ],
                        'category_slug' => 'mango',
                    ],
                    [
                        'key' => 'jolpai-achar',
                        'image' => 'images/banners/jolpai-achar.svg',
                        'eyebrow' => [
                            'bn' => 'ঐতিহ্যের টক-ঝাল',
                            'en' => 'A beloved Bengali classic',
                        ],
                        'headline' => [
                            'bn' => 'জলপাইয়ের',
                            'en' => 'Olive',
                        ],
                        'emphasis' => [
                            'bn' => 'আচার',
                            'en' => 'achar',
                        ],
                        'description' => [
                            'bn' => 'টক, মিষ্টি আর ঝালের ভারসাম্যে প্রতিটি খাবারে যোগ হোক বাড়তি আনন্দ।',
                            'en' => 'A lively balance of tang, sweetness, and spice for every meal.',
                        ],
                        'cta' => [
                            'bn' => 'ফলের আচার দেখুন',
                            'en' => 'Shop fruit achar',
                        ],
                        'category_slug' => 'jolpai',
                    ],
                ],
                'is_public' => true,
            ],
        );
    }
}
