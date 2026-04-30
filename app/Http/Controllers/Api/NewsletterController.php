<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscription;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function subscribe(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:newsletter_subscriptions,email',
        ]);

        $subscription = NewsletterSubscription::create([
            'email' => $validated['email'],
            'is_active' => true,
        ]);

        return response()->json($subscription, 201);
    }

    public function broadcast(Request $request)
    {
        $validated = $request->validate([
            'subject' => 'required|string',
            'message' => 'required|string',
        ]);

        $subscribersCount = NewsletterSubscription::where('is_active', true)->count();

        // Simulate sending email blast
        // In a real app, dispatch a job or use Mail facade

        return response()->json([
            'status' => 'success',
            'message' => "Broadcasting '{$validated['subject']}' to {$subscribersCount} subscribers initiated."
        ]);
    }

    public function index()
    {
        return response()->json(NewsletterSubscription::paginate(20));
    }
}
