<?php

namespace App\Http\Requests;

use App\Models\ShippingZone;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'shipping_zone_id' => ['required', 'integer', Rule::exists('shipping_zones', 'id')->where('is_active', true)],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:32', 'regex:/^(?:\+?88)?01[3-9]\d{8}$/'],
            'shipping_region' => ['required', 'string', 'max:255'],
            'shipping_city' => ['required', 'string', 'max:255'],
            'shipping_area' => ['required', 'string', 'max:255'],
            'shipping_postal_code' => ['nullable', 'string', 'max:32'],
            'shipping_address' => ['required', 'string', 'max:2000'],
            'customer_note' => ['nullable', 'string', 'max:2000'],
            'coupon_code' => ['nullable', 'string', 'max:64'],
            'payment_method' => ['required', 'in:cash_on_delivery'],
        ];
    }

    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->has('shipping_region') || $validator->errors()->has('shipping_zone_id')) {
                    return;
                }

                $zone = ShippingZone::query()->find($this->input('shipping_zone_id'));
                $region = mb_strtolower(trim((string) $this->input('shipping_region')));
                $isCovered = collect($zone?->regions ?? [])->contains(
                    fn (string $coveredRegion): bool => mb_strtolower(trim($coveredRegion)) === $region,
                );

                if (! $isCovered) {
                    $validator->errors()->add(
                        'shipping_region',
                        'Select a delivery region covered by the chosen shipping zone.',
                    );
                }
            },
        ];
    }
}
