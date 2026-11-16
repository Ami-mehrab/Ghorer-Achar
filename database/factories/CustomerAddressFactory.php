<?php

namespace Database\Factories;

use App\Models\CustomerAddress;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CustomerAddress>
 */
class CustomerAddressFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'label' => 'Home',
            'recipient_name' => fake()->name(),
            'phone' => '+8801700000000',
            'district' => 'Dhaka',
            'upazila' => 'Dhanmondi',
            'area' => 'Dhanmondi',
            'postal_code' => '1205',
            'address' => fake()->streetAddress(),
            'is_default' => true,
        ];
    }
}
