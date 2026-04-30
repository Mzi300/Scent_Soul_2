<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function createIntent(Request $request, $orderId)
    {
        $order = Order::findOrFail($orderId);

        // Ensure order belongs to user if authenticated as customer
        if (auth('sanctum')->user()->role !== 'ADMIN' && $order->user_id !== auth('sanctum')->id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Simulate Stripe Intent creation
        // In a real app, you would use Stripe PHP SDK here:
        // \Stripe\Stripe::setApiKey(env('STRIPE_SECRET_KEY'));
        // $paymentIntent = \Stripe\PaymentIntent::create([ ... ]);

        // For simulation, we just create a local payment record
        $transactionId = 'pi_' . Str::random(24);

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'transaction_id' => $transactionId,
                'method' => 'STRIPE',
                'status' => 'PENDING',
                'amount' => $order->total_amount,
            ]
        );

        return response()->json([
            'client_secret' => $transactionId . '_secret_' . Str::random(24),
            'payment_id' => $payment->id
        ]);
    }
}
