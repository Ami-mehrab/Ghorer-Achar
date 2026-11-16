<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class BilingualCatalogContentSeeder extends Seeder
{
    use WithoutModelEvents;

    private const CATEGORIES = [
        'achar' => [
            'english' => [
                'name' => 'Achar',
                'description' => 'Small-batch traditional Bangladeshi pickles.',
                'seo_title' => 'Bangladeshi Achar | Achar & Co.',
                'seo_description' => 'Explore small-batch traditional Bangladeshi achar made with fruit and aromatic spices.',
            ],
            'bengali' => [
                'name_bn' => 'আচার',
                'description_bn' => 'অল্প পরিমাণে যত্নে তৈরি বাংলাদেশের ঐতিহ্যবাহী আচার।',
            ],
            'aliases' => ['achar', 'আচার'],
        ],
        'fruit-achar' => [
            'english' => [
                'name' => 'Fruit Achar',
                'description' => 'Tangy fruit achar made in small batches.',
                'seo_title' => 'Fruit Achar | Achar & Co.',
                'seo_description' => 'Discover tangy fruit achar prepared in small batches with care.',
            ],
            'bengali' => [
                'name_bn' => 'ফলের আচার',
                'description_bn' => 'অল্প পরিমাণে যত্নে তৈরি টক-মজার ফলের আচার।',
            ],
            'aliases' => [
                'fruit achar',
                'aamer achar',
                'amer achar',
                'jolpaiyer achar',
                'ফলের আচার',
                'আমের আচার',
                'জলপাইয়ের আচার',
            ],
        ],
        'spicy-achar' => [
            'english' => [
                'name' => 'Spicy Achar',
                'description' => 'Bold, savory achar with aromatic spices.',
                'seo_title' => 'Spicy Achar | Achar & Co.',
                'seo_description' => 'Explore spicy achar prepared with aromatic spices in small batches.',
            ],
            'bengali' => [
                'name_bn' => 'ঝাল আচার',
                'description_bn' => 'সুগন্ধি মসলায় তৈরি ঝাল ও মজাদার আচার।',
            ],
            'aliases' => ['spicy achar', 'ঝাল আচার'],
        ],
    ];

    private const PRODUCTS = [
        'mango-achar' => [
            'english' => [
                'name' => 'Traditional Mango Achar',
                'short_description' => 'Traditional green mango achar with mustard oil and warming spices.',
                'description' => 'A bright, tangy mango pickle made in small batches with mustard oil and a fragrant blend of Bengali spices.',
                'ingredients' => 'Green mango, mustard oil, salt, chili, turmeric, fenugreek and traditional spices.',
                'storage_instructions' => 'Keep sealed in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.',
                'seo_title' => 'Traditional Mango Achar | Achar & Co.',
                'seo_description' => 'Traditional green mango achar made in small batches with mustard oil and Bengali spices.',
            ],
            'bengali' => [
                'name_bn' => 'টক-মিষ্টি আমের আচার',
                'short_description_bn' => 'সরিষার তেল ও উষ্ণ মসলায় তৈরি ঐতিহ্যবাহী কাঁচা আমের আচার।',
                'description_bn' => 'বাংলার সুগন্ধি মসলার মিশ্রণ ও সরিষার তেলে অল্প পরিমাণে যত্নে তৈরি টক-মজার কাঁচা আমের আচার।',
                'ingredients_bn' => 'কাঁচা আম, সরিষার তেল, লবণ, মরিচ, হলুদ, মেথি ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions_bn' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            ],
            'aliases' => ['aamer achar', 'amer achar', 'আমের আচার', 'কাঁচা আমের আচার'],
        ],
        'olive-achar' => [
            'english' => [
                'name' => 'Spiced Olive Achar',
                'short_description' => 'Savory green olive achar with a fragrant, balanced spice blend.',
                'description' => 'A savory olive pickle with a balanced blend of aromatic spices and the gentle warmth of mustard oil.',
                'ingredients' => 'Olive, mustard oil, salt, chili, turmeric, fenugreek and traditional spices.',
                'storage_instructions' => 'Keep sealed in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.',
                'seo_title' => 'Spiced Olive Achar | Achar & Co.',
                'seo_description' => 'Discover savory olive achar prepared in small batches with mustard oil and aromatic spices.',
            ],
            'bengali' => [
                'name_bn' => 'মশলাদার অলিভ আচার',
                'short_description_bn' => 'সুগন্ধি ও ভারসাম্যপূর্ণ মসলায় তৈরি মজাদার সবুজ অলিভের আচার।',
                'description_bn' => 'সুগন্ধি মসলার ভারসাম্যপূর্ণ মিশ্রণ ও সরিষার তেলের মৃদু উষ্ণতায় তৈরি মজাদার অলিভের আচার।',
                'ingredients_bn' => 'অলিভ, সরিষার তেল, লবণ, মরিচ, হলুদ, মেথি ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions_bn' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            ],
            'aliases' => ['olive achar', 'অলিভ আচার', 'মশলাদার অলিভ আচার'],
        ],
        'garlic-achar' => [
            'english' => [
                'name' => 'Roasted Garlic Achar',
                'short_description' => 'Savory whole garlic cloves with mustard oil and aromatic spices.',
                'description' => 'Whole garlic cloves mellowed in mustard oil, then layered with a deep, savory spice blend.',
                'ingredients' => 'Garlic, mustard oil, salt, chili, turmeric, nigella and traditional spices.',
                'storage_instructions' => 'Keep sealed in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.',
                'seo_title' => 'Roasted Garlic Achar | Achar & Co.',
                'seo_description' => 'Whole garlic achar with mustard oil and aromatic Bengali spices, prepared in small batches.',
            ],
            'bengali' => [
                'name_bn' => 'মসলাদার রসুনের আচার',
                'short_description_bn' => 'সরিষার তেল ও সুগন্ধি মসলায় তৈরি আস্ত রসুনের কোয়ার মজাদার আচার।',
                'description_bn' => 'আস্ত রসুনের কোয়া সরিষার তেলে নরম করে সুগন্ধি ও গভীর স্বাদের মসলার মিশ্রণে তৈরি এই আচার।',
                'ingredients_bn' => 'রসুন, সরিষার তেল, লবণ, মরিচ, হলুদ, কালোজিরা ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions_bn' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            ],
            'aliases' => ['garlic achar', 'roshun achar', 'রসুনের আচার'],
        ],
        'naga-chili-achar' => [
            'english' => [
                'name' => 'Naga Chili Achar',
                'short_description' => 'Fiery Naga chili achar balanced with mustard oil, garlic and spices.',
                'description' => 'A bold, fiery Naga chili pickle balanced with mustard oil, citrusy notes and aromatic spices.',
                'ingredients' => 'Naga chili, mustard oil, salt, garlic, lime and traditional spices.',
                'storage_instructions' => 'Keep sealed in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.',
                'seo_title' => 'Naga Chili Achar | Achar & Co.',
                'seo_description' => 'Small-batch Naga chili achar made with mustard oil, garlic and aromatic spices.',
            ],
            'bengali' => [
                'name_bn' => 'নাগা মরিচের আচার',
                'short_description_bn' => 'সরিষার তেল, রসুন ও মসলায় তৈরি ঝাল নাগা মরিচের আচার।',
                'description_bn' => 'সরিষার তেলের ভারসাম্য, লেবুর হালকা টক স্বাদ ও সুগন্ধি মসলায় তৈরি ঝাঁঝালো নাগা মরিচের আচার।',
                'ingredients_bn' => 'নাগা মরিচ, সরিষার তেল, লবণ, রসুন, লেবু ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions_bn' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            ],
            'aliases' => ['naga achar', 'naga morich achar', 'নাগা মরিচের আচার'],
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (self::CATEGORIES as $slug => $content) {
            $category = ProductCategory::query()->where('slug', $slug)->first();

            if ($category !== null) {
                $this->seedRecord($category, $content);
            }
        }

        foreach (self::PRODUCTS as $slug => $content) {
            $product = Product::query()->where('slug', $slug)->first();

            if ($product !== null) {
                $this->seedRecord($product, $content);
            }
        }
    }

    /**
     * @param  array{english: array<string, string>, bengali: array<string, string>, aliases: list<string>}  $content
     */
    private function seedRecord(Product|ProductCategory $record, array $content): void
    {
        $updates = [];

        foreach ($content['bengali'] as $field => $translation) {
            if (blank($record->getAttribute($field))) {
                $updates[$field] = $translation;
            }
        }

        foreach ($content['english'] as $field => $translation) {
            if ($this->containsBengali($record->getAttribute($field))) {
                $updates[$field] = $translation;
            }
        }

        $aliases = array_values(array_unique([
            ...($record->search_aliases ?? []),
            ...$content['aliases'],
        ]));

        if ($aliases !== ($record->search_aliases ?? [])) {
            $updates['search_aliases'] = $aliases;
        }

        if ($updates !== []) {
            $record->fill($updates)->save();
        }
    }

    private function containsBengali(mixed $value): bool
    {
        return is_string($value)
            && preg_match('/[\x{0980}-\x{09FF}]/u', $value) === 1;
    }
}
