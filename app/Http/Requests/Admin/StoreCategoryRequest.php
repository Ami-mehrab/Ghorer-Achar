<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCategoryRequest extends FormRequest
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
            'parent_id' => ['nullable', 'integer', 'exists:product_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'name_bn' => [
                'nullable',
                'string',
                'max:255',
                Rule::requiredIf(! $this->has('is_active') || $this->boolean('is_active')),
            ],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('product_categories', 'slug')->ignore($this->route('category'))],
            'description' => ['nullable', 'string', 'max:5000'],
            'description_bn' => [
                'nullable',
                'string',
                'max:5000',
                Rule::requiredIf(
                    (! $this->has('is_active') || $this->boolean('is_active'))
                    && filled($this->input('description')),
                ),
            ],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'search_aliases' => ['sometimes', 'array', 'max:20'],
            'search_aliases.*' => ['string', 'max:120'],
            'sort_order' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
