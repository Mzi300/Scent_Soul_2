<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of products with filtering and search.
     */
    public function index(Request $request)
    {
        $query = Product::with(['category', 'images', 'variations']);

        // Filtering by category slug
        if ($request->has('category_slug')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category_slug);
            });
        }

        // Filtering by brand
        if ($request->has('brand')) {
            $query->where('brand', $request->brand);
        }

        // Filtering by featured
        if ($request->has('is_featured')) {
            $query->where('is_featured', filter_var($request->is_featured, FILTER_VALIDATE_BOOLEAN));
        }

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        // Ordering
        $orderBy = $request->get('ordering', 'created_at');
        $direction = str_starts_with($orderBy, '-') ? 'desc' : 'asc';
        $column = ltrim($orderBy, '-');
        
        $allowedSortColumns = ['price', 'created_at', 'rating'];
        if (in_array($column, $allowedSortColumns)) {
            $query->orderBy($column, $direction);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        return response()->json($query->paginate(12));
    }

    /**
     * Display the specified product by slug.
     */
    public function show($slug)
    {
        $product = Product::with(['category', 'images', 'variations.color', 'variations.size'])
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json($product);
    }

    /**
     * Get distinct brands list.
     */
    public function brands()
    {
        $brands = Product::whereNotNull('brand')
            ->where('brand', '!=', '')
            ->distinct()
            ->orderBy('brand')
            ->pluck('brand');

        return response()->json($brands);
    }

    /**
     * Admin: Store a newly created product in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:200',
            'category_id' => 'required|exists:categories,id',
            'description' => 'required|string',
            'price' => 'required|numeric',
            // Add other validations...
        ]);

        $product = Product::create($validated);
        
        if ($request->has('colors')) {
            $product->colors()->sync($request->colors);
        }
        if ($request->has('sizes')) {
            $product->sizes()->sync($request->sizes);
        }

        return response()->json($product, 201);
    }

    /**
     * Admin: Update the specified product in storage.
     */
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        
        // Similar validation...
        $product->update($request->all());

        if ($request->has('colors')) {
            $product->colors()->sync($request->colors);
        }
        if ($request->has('sizes')) {
            $product->sizes()->sync($request->sizes);
        }

        return response()->json($product);
    }

    /**
     * Admin: Remove the specified product from storage.
     */
    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();
        return response()->json(null, 204);
    }

    /**
     * Generate AI Product description based on image
     */
    public function aiProductDescription(Request $request)
    {
        $request->validate([
            'image' => 'required|file|image|max:10240',
        ]);

        // Logic to call OpenAI Vision API would go here
        // Using HTTP Client: Http::withToken(env('OPENAI_API_KEY'))->post('https://api.openai.com/v1/chat/completions', [...])

        // Fallback simulated response
        return response()->json([
            "description" => "An exquisite premium item crafted with passion. Its rich essence and beautiful design elevate any space or occasion, delivering a truly luxurious luxury experience.",
            "colors" => "Gold, Midnight Blue",
            "sizes" => "Small, Medium, Large"
        ]);
    }
}
