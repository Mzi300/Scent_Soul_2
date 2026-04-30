<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyTransaction;
use Illuminate\Http\Request;

class LoyaltyTransactionController extends Controller
{
    public function index(Request $request)
    {
        $user = auth('sanctum')->user();
        
        $query = LoyaltyTransaction::query();
        
        if ($user->role !== 'ADMIN') {
            $query->where('user_id', $user->id);
        } elseif ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        return response()->json($query->orderBy('created_at', 'desc')->paginate(20));
    }
}
