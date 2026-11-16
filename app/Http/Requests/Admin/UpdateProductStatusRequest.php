<?php

namespace App\Http\Requests\Admin;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProductStatusRequest extends FormRequest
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
        return [
            'status' => ['required', Rule::enum(ProductStatus::class)],
        ];
    }

    /**
     * @return array<int, \Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->input('status') !== ProductStatus::Published->value) {
                    return;
                }

                $product = $this->route('product');

                if (! $product instanceof Product) {
                    return;
                }

                $requiredTranslations = [
                    'name_bn' => $product->name_bn,
                    'short_description_bn' => filled($product->short_description)
                        ? $product->short_description_bn
                        : true,
                    'description_bn' => filled($product->description)
                        ? $product->description_bn
                        : true,
                ];

                foreach ($requiredTranslations as $field => $translation) {
                    if (blank($translation)) {
                        $validator->errors()->add($field, 'Add and approve the Bengali translation before publishing.');
                    }
                }
            },
        ];
    }
}
