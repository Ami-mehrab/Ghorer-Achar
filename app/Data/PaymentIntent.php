<?php

namespace App\Data;

final readonly class PaymentIntent
{
    /**
     * @param  array<string, scalar|null>  $metadata
     */
    public function __construct(
        public string $status,
        public ?string $redirectUrl = null,
        public ?string $reference = null,
        public array $metadata = [],
    ) {}
}
