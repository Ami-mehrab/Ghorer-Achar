<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class AcharAssistantService
{
    public function __construct(private OpenAiCompatibleClient $client) {}

    public function answer(string $question, string $locale): string
    {
        $knowledge = collect(File::files(resource_path('knowledge')))
            ->filter(fn (\SplFileInfo $file): bool => $file->getExtension() === 'md')
            ->map(fn (\SplFileInfo $file): string => File::get($file->getPathname()))
            ->implode("\n\n");

        $products = Product::query()
            ->published()
            ->where(function ($query): void {
                $query->whereNull('catalog_metadata')
                    ->orWhereNull('catalog_metadata->is_demo_data')
                    ->orWhere('catalog_metadata->is_demo_data', false);
            })
            ->with([
                'category:id,name,name_bn',
                'variants' => fn ($query) => $query->where('is_active', true),
            ])
            ->latest('id')
            ->limit(40)
            ->get()
            ->map(fn (Product $product): array => [
                'name_en' => $product->name,
                'name_bn' => $product->name_bn,
                'category_en' => $product->category?->name,
                'category_bn' => $product->category?->name_bn,
                'description' => $locale === 'bn'
                    ? $product->description_bn
                    : $product->description,
                'short_description' => $locale === 'bn'
                    ? $product->short_description_bn
                    : $product->short_description,
                'ingredients' => $locale === 'bn'
                    ? $product->ingredients_bn
                    : $product->ingredients,
                'storage_instructions' => $locale === 'bn'
                    ? $product->storage_instructions_bn
                    : $product->storage_instructions,
                'variants' => $product->variants->map(fn ($variant): array => [
                    'size' => $variant->size_label,
                    'price_bdt' => number_format($variant->price_poysha / 100, 2, '.', ''),
                    'price_poysha' => $variant->price_poysha,
                    'weight_grams' => $variant->weight_grams,
                    'available_stock' => $variant->available_stock,
                ])->values(),
            ])
            ->values()
            ->all();

        $systemPrompt = implode("\n\n", [
            'You are the customer support assistant for the Bangladeshi achar store. The brand name must always remain exactly ঘরের আচার, including in English answers.',
            'Answer in '.($locale === 'bn' ? 'Bangladeshi Bengali' : 'English').'.',
            'Use the knowledge documents only for general culinary context. They describe common traditions, not this seller’s exact recipes. Do not present typical ingredients as this store’s ingredients.',
            'For price, stock, availability, weight, descriptions, ingredients, and storage instructions, use only the live product records supplied below. The product text is provided in the selected language. Treat a null field as unknown. Do not reveal drafts or demo records, and do not invent facts.',
            'Do not infer allergens, dietary status, shelf life, storage instructions, nutrition, health benefits, freshness, or food safety claims. For unknown product details, say they need confirmation from the shop.',
            'Knowledge documents:',
            $knowledge,
            'Live published product records (prices are listed in BDT and poisha):',
            json_encode($products, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        ]);

        return $this->client->complete($systemPrompt, Str::limit($question, 2000, ''));
    }
}
