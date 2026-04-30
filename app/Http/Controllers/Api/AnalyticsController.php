<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PageView;
use App\Models\Order;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function log(Request $request)
    {
        $validated = $request->validate([
            'path' => 'required|string|max:500',
            'session_id' => 'nullable|string|max:100',
            'referrer' => 'nullable|string|max:500',
        ]);

        PageView::create([
            'path' => $validated['path'],
            'session_id' => $validated['session_id'] ?? 'anonymous',
            'user_id' => auth('sanctum')->id(),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'referrer' => $validated['referrer'] ?? null,
        ]);

        return response()->json(['status' => 'logged'], 201);
    }

    public function summary()
    {
        $today = Carbon::today();
        $days30 = Carbon::now()->subDays(30);

        // Traffic Data
        $trafficData = PageView::select(DB::raw('DATE(timestamp) as day'), DB::raw('count(*) as visits'), DB::raw('count(distinct session_id) as unique_visitors'))
            ->where('timestamp', '>=', $days30)
            ->groupBy('day')
            ->orderBy('day', 'desc')
            ->get();

        // Orders Data
        $orderData = Order::select(DB::raw('DATE(created_at) as day'), DB::raw('count(*) as orders'), DB::raw('sum(total_amount) as revenue'))
            ->where('created_at', '>=', $days30)
            ->where('status', '!=', 'CANCELLED')
            ->groupBy('day')
            ->orderBy('day', 'desc')
            ->get();

        // Top Pages
        $topPages = PageView::select('path', DB::raw('count(*) as count'))
            ->groupBy('path')
            ->orderBy('count', 'desc')
            ->take(10)
            ->get();

        $recentActivity = PageView::orderBy('timestamp', 'desc')->take(50)->get();

        return response()->json([
            'traffic' => $trafficData,
            'orders_daily' => $orderData,
            'top_pages' => $topPages,
            'recent_activity' => $recentActivity,
            'stats' => [
                'today_visits' => PageView::whereDate('timestamp', $today)->count(),
                'unique_visitors_total' => PageView::distinct('session_id')->count('session_id')
            ]
        ]);
    }
}
