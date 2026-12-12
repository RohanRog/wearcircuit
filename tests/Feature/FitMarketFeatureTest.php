<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FitMarketFeatureTest extends TestCase
{
    use RefreshDatabase;

    private int $productId;

    private int $sellerId;

    private int $offerId;

    protected function setUp(): void
    {
        parent::setUp();

        $now = now();

        // Create a demonstration product.
        $this->productId = DB::table('products')->insertGetId([
            'name' => 'FitMarket Test Product',
            'slug' => 'fitmarket-test-product',
            'category' => 'Running',
            'short_description' => 'Test product description.',
            'description' => 'A product created for automated testing.',
            'image_url' => null,
            'is_featured' => true,
            'is_trending' => false,
            'is_new' => false,
            'is_active' => true,
            'popularity' => 100,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // Create a demonstration seller.
        $this->sellerId = DB::table('sellers')->insertGetId([
            'name' => 'FitMarket Test Seller',
            'slug' => 'fitmarket-test-seller',
            'description' => 'A seller created for testing.',
            'rating' => 4.8,
            'review_count' => 100,
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        // Create a seller offer.
        $this->offerId = DB::table('offers')->insertGetId([
            'product_id' => $this->productId,
            'seller_id' => $this->sellerId,
            'price' => 12.50,
            'currency' => 'EUR',
            'stock' => 5,
            'delivery_type' => 'instant',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    /** Test that the public product catalogue works. */
    public function test_product_catalogue_returns_products(): void
    {
        $response = $this->getJson('/api/products');

        $response
            ->assertOk()
            ->assertJsonPath(
                'data.0.slug',
                'fitmarket-test-product'
            );

        $this->assertGreaterThan(
            0,
            $response->json('meta.count')
        );
    }

    /** Test that product details include seller offers. */
    public function test_product_details_include_seller_offers(): void
    {
        $response = $this->getJson(
            '/api/products/fitmarket-test-product'
        );

        $response
            ->assertOk()
            ->assertJsonPath(
                'data.name',
                'FitMarket Test Product'
            )
            ->assertJsonPath(
                'data.offers.0.seller.name',
                'FitMarket Test Seller'
            );

        $this->assertNotEmpty(
            $response->json('data.offers')
        );
    }

    /** Test a successful checkout and digital key generation. */
    public function test_customer_can_complete_checkout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/checkout', [
            'items' => [
                [
                    'offer_id' => $this->offerId,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('order.status', 'completed')
            ->assertJsonPath(
                'message',
                'Demo checkout completed successfully. No real payment was processed.'
            );

        // Verify the order was saved.
        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'total_amount' => 12.50,
            'currency' => 'EUR',
            'status' => 'completed',
        ]);

        // Verify the order item was created.
        $this->assertDatabaseHas('order_items', [
            'product_id' => $this->productId,
            'seller_id' => $this->sellerId,
            'product_name' => 'FitMarket Test Product',
            'seller_name' => 'FitMarket Test Seller',
        ]);

        // Verify a digital key was generated.
        $this->assertDatabaseCount('digital_keys', 1);

        $this->assertDatabaseHas('digital_keys', [
            'status' => 'issued',
        ]);

        // Verify seller stock decreased.
        $this->assertDatabaseHas('offers', [
            'id' => $this->offerId,
            'stock' => 4,
        ]);

        // Verify the generated activation code.
        $activationCode = DB::table('digital_keys')
            ->value('activation_code');

        $this->assertMatchesRegularExpression(
            '/^FIT-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/',
            $activationCode
        );
    }

    /** Test that checkout rejects purchases exceeding available stock. */
    public function test_checkout_rejects_insufficient_stock(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/checkout', [
            'items' => [
                [
                    'offer_id' => $this->offerId,
                    'quantity' => 6,
                ],
            ],
        ]);

        $response->assertUnprocessable();

        // No order should be created.
        $this->assertDatabaseCount('orders', 0);

        // Stock must remain unchanged.
        $this->assertDatabaseHas('offers', [
            'id' => $this->offerId,
            'stock' => 5,
        ]);
    }

    /** Test that customers can only access their own orders. */
    public function test_customer_cannot_see_another_customers_orders(): void
    {
        $customerOne = User::factory()->create();
        $customerTwo = User::factory()->create();

        // Customer one completes a purchase.
        $this->actingAs($customerOne)->postJson('/checkout', [
            'items' => [
                [
                    'offer_id' => $this->offerId,
                    'quantity' => 1,
                ],
            ],
        ])->assertCreated();

        // Customer two must not see customer one's order.
        $this->actingAs($customerTwo)
            ->get('/orders')
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page
                    ->component('orders/index')
                    ->has('orders', 0)
            );
    }
}
