<?php

namespace Database\Factories;

use App\Models\ShippingZone;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ShippingZone>
 */
class ShippingZoneFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->city().' delivery',
            'regions' => [fake()->city()],
            'delivery_charge_poysha' => 8000,
            'free_shipping_threshold_poysha' => null,
            'is_active' => true,
        ];
    }
}
