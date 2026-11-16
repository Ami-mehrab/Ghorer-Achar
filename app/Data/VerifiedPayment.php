<?php

namespace App\Data;

final readonly class VerifiedPayment
{
    public function __construct(
        public string $reference,
        public int $amountPoysha,
        public string $status,
    ) {}
}
