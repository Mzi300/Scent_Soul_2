<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'status', 'payment_method', 'payment_status', 
        'total_amount', 'shipping_address', 'points_redeemed', 
        'points_earned', 'tracking_number', 'courier_name'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
