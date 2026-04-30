<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSettings;
use Illuminate\Http\Request;

class SiteSettingsController extends Controller
{
    public function show()
    {
        $settings = SiteSettings::loadSettings();
        return response()->json($settings);
    }

    public function update(Request $request)
    {
        $settings = SiteSettings::loadSettings();
        $settings->update($request->all());
        return response()->json($settings);
    }
}
