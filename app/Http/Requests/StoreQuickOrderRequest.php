<?php

namespace App\Http\Requests;

class StoreQuickOrderRequest extends CheckoutRequest
{
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ];
    }
}
