<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductVariant>
 */
class ProductVariantFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'name' => '250g Jar',
            'size_label' => '250g',
            'sku' => fake()->unique()->bothify('VAR-####'),
            'weight_grams' => 250,
            'price_poysha' => 50000,
            'compare_at_price_poysha' => null,
            'stock_on_hand' => 20,
            'stock_reserved' => 0,
            'is_active' => true,
        ];
    }
}
