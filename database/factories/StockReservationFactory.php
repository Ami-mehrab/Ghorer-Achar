<?php

namespace Database\Factories;

use App\Enums\ReservationStatus;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StockReservation>
 */
class StockReservationFactory extends Factory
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
            'quantity' => 1,
            'status' => ReservationStatus::Reserved->value,
        ];
    }
}
