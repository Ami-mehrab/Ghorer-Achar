<?php

namespace App\Models;

use Database\Factories\ShippingZoneFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ShippingZone extends Model
{
    /** @use HasFactory<ShippingZoneFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'regions',
        'delivery_charge_poysha',
        'free_shipping_threshold_poysha',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'regions' => 'array',
            'delivery_charge_poysha' => 'integer',
            'free_shipping_threshold_poysha' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
