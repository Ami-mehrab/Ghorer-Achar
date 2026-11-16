<?php

namespace App\Http\Requests\Admin;

use App\Enums\ProductStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user('admin')?->hasPermissionTo('catalog.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $product = $this->route('product');
        $rules = [
            'category_id' => ['nullable', 'integer', 'exists:product_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'name_bn' => [
                'nullable',
                'string',
                'max:255',
                Rule::requiredIf($this->input('status') === ProductStatus::Published->value),
            ],
            'slug' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('products', 'slug')->ignore($product)],
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('products', 'sku')->ignore($product)],
            'status' => ['required', Rule::enum(ProductStatus::class)],
            'short_description' => ['nullable', 'string', 'max:500'],
            'short_description_bn' => [
                'nullable',
                'string',
                'max:500',
                Rule::requiredIf(
                    $this->input('status') === ProductStatus::Published->value
                    && filled($this->input('short_description')),
                ),
            ],
            'description' => ['nullable', 'string', 'max:50000'],
            'description_bn' => [
                'nullable',
                'string',
                'max:50000',
                Rule::requiredIf(
                    $this->input('status') === ProductStatus::Published->value
                    && filled($this->input('description')),
                ),
            ],
            'ingredients' => ['nullable', 'string', 'max:10000'],
            'ingredients_bn' => ['nullable', 'string', 'max:10000'],
            'storage_instructions' => ['nullable', 'string', 'max:5000'],
            'storage_instructions_bn' => ['nullable', 'string', 'max:5000'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'is_featured' => ['sometimes', 'boolean'],
            'search_aliases' => ['sometimes', 'array', 'max:20'],
            'search_aliases.*' => ['string', 'max:120'],
            'variants' => ['required', 'array', 'min:1', 'max:20'],
            'images' => ['sometimes', 'array', 'max:10'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:4096'],
        ];

        foreach ((array) $this->input('variants', []) as $index => $variant) {
            $variantId = $variant['id'] ?? null;

            $rules["variants.{$index}.id"] = [
                'nullable',
                'integer',
                Rule::exists('product_variants', 'id')->where('product_id', $product?->id ?? 0),
            ];
            $rules["variants.{$index}.name"] = ['required', 'string', 'max:255'];
            $rules["variants.{$index}.size_label"] = ['required', 'string', 'max:64'];
            $rules["variants.{$index}.sku"] = [
                'required',
                'string',
                'max:255',
                Rule::unique('product_variants', 'sku')->ignore($variantId),
            ];
            $rules["variants.{$index}.weight_grams"] = ['required', 'integer', 'min:1', 'max:100000'];
            $rules["variants.{$index}.price_poysha"] = ['required', 'integer', 'min:1'];
            $rules["variants.{$index}.compare_at_price_poysha"] = ['nullable', 'integer', 'min:1'];
            $rules["variants.{$index}.stock_on_hand"] = ['required', 'integer', 'min:0', 'max:1000000'];
            $rules["variants.{$index}.is_active"] = ['sometimes', 'boolean'];
        }

        return $rules;
    }
}
