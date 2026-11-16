<?php

namespace App\Contracts;

use App\Data\PaymentIntent;
use App\Data\VerifiedPayment;
use App\Models\Order;
use Illuminate\Http\Request;

interface PaymentGateway
{
    public function key(): string;

    public function initiate(Order $order, string $idempotencyKey): PaymentIntent;

    public function verifyWebhook(Request $request): VerifiedPayment;
}
