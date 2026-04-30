<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('hero_background')->nullable();
            $table->string('site_name')->default('Scent & Soul');
            $table->string('tagline')->default('Elevate Your Life Through Essence.');
            $table->decimal('vat_rate', 5, 2)->default(15.00);
            
            $table->string('contact_email')->nullable();
            $table->string('contact_phone_tel')->nullable();
            $table->string('contact_phone_cell')->nullable();
            $table->text('contact_address')->nullable();
            
            $table->string('whatsapp_number')->nullable();
            $table->string('instagram_url')->nullable();
            $table->string('facebook_url')->nullable();
            
            $table->text('about_text')->nullable();
            $table->text('disclaimer_text')->nullable();
            $table->text('privacy_text')->nullable();
            $table->text('refunds_text')->nullable();
            $table->text('shipping_text')->nullable();
            $table->text('terms_text')->nullable();
            
            $table->text('bassonia_store_info')->nullable();
            $table->text('faq_text')->nullable();
            
            $table->enum('theme', ['light', 'dark'])->default('light');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
