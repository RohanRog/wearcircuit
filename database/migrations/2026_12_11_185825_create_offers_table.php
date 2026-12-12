<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('offers', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('seller_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->decimal('price', 10, 2);
            $table->char('currency', 3)->default('EUR');

            $table->unsignedInteger('stock')->default(0);

            $table->string('delivery_type')->default('instant');

            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->unique(['product_id', 'seller_id']);

            $table->index(['is_active', 'price']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('offers');
    }
};
