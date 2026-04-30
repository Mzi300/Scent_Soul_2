<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    /**
     * Display a listing of orders for the authenticated user.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        $query = Order::with('items.product.images');

        // Admins can see all orders
        if ($user->role === 'ADMIN' || $user->role === 'STAFF') {
            $query->with('user');
        } else {
            $query->where('user_id', $user->id);
        }

        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    /**
     * Store a newly created order.
     */
    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'shipping_address' => 'required|string',
            'payment_method' => 'string'
        ]);

        return DB::transaction(function () use ($request) {
            $totalAmount = 0;
            $itemsToCreate = [];

            foreach ($request->items as $itemData) {
                $product = Product::findOrFail($itemData['product_id']);
                $price = $product->price;
                $totalAmount += $price * $itemData['quantity'];

                $itemsToCreate[] = [
                    'product_id' => $product->id,
                    'quantity' => $itemData['quantity'],
                    'price' => $price,
                ];
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'total_amount' => $totalAmount,
                'shipping_address' => $request->shipping_address,
                'payment_method' => $request->payment_method ?? 'CREDIT_CARD',
                'status' => 'PENDING',
                'payment_status' => 'PENDING',
            ]);

            foreach ($itemsToCreate as $item) {
                $order->items()->create($item);
            }

            return response()->json($order->load('items.product'), 201);
        });
    }

    /**
     * Update order status (Admin only).
     */
    public function updateStatus(Request $request, $id)
    {
        if ($request->user()->role !== 'ADMIN' && $request->user()->role !== 'STAFF') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'status' => 'required|string|in:PENDING,PAID,SHIPPED,DELIVERED,CANCELLED',
            'tracking_number' => 'string|nullable',
            'courier_name' => 'string|nullable'
        ]);

        $order = Order::findOrFail($id);
        $order->update($request->only(['status', 'tracking_number', 'courier_name']));

        return response()->json($order);
    }
}
