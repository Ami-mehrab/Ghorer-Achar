<?php

namespace Database\Seeders;

use App\Models\Coupon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DemoCouponSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Coupon::query()->firstOrCreate(
            ['code' => 'ACHAR10'],
            [
                'discount_type' => 'percentage',
                'value' => 10,
                'minimum_subtotal_poysha' => 0,
                'usage_limit' => 50,
                'usage_count' => 0,
                'starts_at' => null,
                'expires_at' => null,
                'is_active' => true,
            ],
        );
    }
}
