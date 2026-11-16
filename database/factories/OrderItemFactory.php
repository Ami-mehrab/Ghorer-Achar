<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'product_variant_id' => ProductVariant::factory(),
            'product_name' => 'Achar',
            'variant_name' => '250g Jar',
            'sku' => fake()->unique()->bothify('VAR-####'),
            'quantity' => 1,
            'unit_price_poysha' => 50000,
            'line_total_poysha' => 50000,
        ];
    }
}
