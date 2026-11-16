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
        Schema::table('product_categories', function (Blueprint $table) {
            $table->string('name_bn')->nullable();
            $table->text('description_bn')->nullable();
            $table->json('search_aliases')->nullable();
            $table->json('metadata')->nullable();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->string('name_bn')->nullable();
            $table->string('short_description_bn', 500)->nullable();
            $table->longText('description_bn')->nullable();
            $table->text('ingredients_bn')->nullable();
            $table->text('storage_instructions_bn')->nullable();
            $table->string('source_id', 64)->nullable()->unique();
            $table->json('search_aliases')->nullable();
            $table->json('catalog_metadata')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropUnique(['source_id']);
            $table->dropColumn([
                'name_bn',
                'short_description_bn',
                'description_bn',
                'ingredients_bn',
                'storage_instructions_bn',
                'source_id',
                'search_aliases',
                'catalog_metadata',
            ]);
        });

        Schema::table('product_categories', function (Blueprint $table) {
            $table->dropColumn([
                'name_bn',
                'description_bn',
                'search_aliases',
                'metadata',
            ]);
        });
    }
};
