<?php

namespace App\Models;

use Database\Factories\CouponFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    /** @use HasFactory<CouponFactory> */
    use HasFactory;

    protected $fillable = [
        'code',
        'discount_type',
        'value',
        'minimum_subtotal_poysha',
        'usage_limit',
        'usage_count',
        'starts_at',
        'expires_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'integer',
            'minimum_subtotal_poysha' => 'integer',
            'usage_limit' => 'integer',
            'usage_count' => 'integer',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function isUsable(int $subtotalPoysha): bool
    {
        return $this->is_active
            && $subtotalPoysha >= $this->minimum_subtotal_poysha
            && ($this->starts_at === null || $this->starts_at->isPast())
            && ($this->expires_at === null || $this->expires_at->isFuture())
            && ($this->usage_limit === null || $this->usage_count < $this->usage_limit);
    }

    public function discountFor(int $subtotalPoysha): int
    {
        if ($this->discount_type === 'percentage') {
            return min($subtotalPoysha, intdiv($subtotalPoysha * min($this->value, 100), 100));
        }

        return min($subtotalPoysha, $this->value);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
