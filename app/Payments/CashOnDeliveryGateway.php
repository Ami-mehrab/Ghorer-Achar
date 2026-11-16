<?php

namespace App\Payments;

use App\Contracts\PaymentGateway;
use App\Data\PaymentIntent;
use App\Data\VerifiedPayment;
use App\Models\Order;
use Illuminate\Http\Request;
use LogicException;

class CashOnDeliveryGateway implements PaymentGateway
{
    public function key(): string
    {
        return 'cash_on_delivery';
    }

    public function initiate(Order $order, string $idempotencyKey): PaymentIntent
    {
        return new PaymentIntent(
            status: 'pending',
            metadata: ['collection' => 'on_delivery', 'idempotency_key' => $idempotencyKey],
        );
    }

    public function verifyWebhook(Request $request): VerifiedPayment
    {
        throw new LogicException('Cash on delivery does not accept payment webhooks.');
    }
}
