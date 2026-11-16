<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => (string) Str::uuid(),
            'status' => OrderStatus::Pending,
            'payment_method' => 'cash_on_delivery',
            'payment_status' => PaymentStatus::Pending,
            'customer_name' => fake()->name(),
            'customer_email' => fake()->safeEmail(),
            'customer_phone' => '+8801700000000',
            'shipping_region' => 'Dhaka',
            'shipping_city' => 'Dhaka',
            'shipping_address' => fake()->streetAddress(),
            'subtotal_poysha' => 50000,
            'discount_poysha' => 0,
            'shipping_poysha' => 8000,
            'total_poysha' => 58000,
        ];
    }
}
