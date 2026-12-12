<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FitMarketSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        /*
        |--------------------------------------------------------------------------
        | 1. SELLERS
        |--------------------------------------------------------------------------
        */

        $sellers = [
            ['name' => 'FitGear', 'slug' => 'fitgear', 'rating' => 4.80, 'review_count' => 125],
            ['name' => 'RunHub', 'slug' => 'runhub', 'rating' => 4.70, 'review_count' => 98],
            ['name' => 'ActiveStore', 'slug' => 'activestore', 'rating' => 4.60, 'review_count' => 84],
            ['name' => 'PulseDigital', 'slug' => 'pulsedigital', 'rating' => 4.90, 'review_count' => 156],
            ['name' => 'MotionLab', 'slug' => 'motionlab', 'rating' => 4.50, 'review_count' => 72],
        ];

        foreach ($sellers as &$seller) {
            $seller['description'] = 'Fictional FitMarket demonstration seller.';
            $seller['is_active'] = true;
            $seller['created_at'] = $now;
            $seller['updated_at'] = $now;
        }
        unset($seller);

        DB::table('sellers')->upsert(
            $sellers,
            ['slug'],
            ['name', 'rating', 'review_count', 'description', 'is_active', 'updated_at']
        );

        /*
        |--------------------------------------------------------------------------
        | 2. SMARTWATCH DEVICE MODELS
        |--------------------------------------------------------------------------
        */

        $devices = [
            ['brand' => 'Amazfit', 'model' => 'Cheetah', 'operating_system' => 'Zepp OS'],
            ['brand' => 'Amazfit', 'model' => 'Balance', 'operating_system' => 'Zepp OS'],
            ['brand' => 'Garmin', 'model' => 'Forerunner 265', 'operating_system' => 'Garmin OS'],
            ['brand' => 'Garmin', 'model' => 'Venu 3', 'operating_system' => 'Garmin OS'],
            ['brand' => 'Huawei', 'model' => 'Watch GT 4', 'operating_system' => 'HarmonyOS'],
            ['brand' => 'Huawei', 'model' => 'Watch Fit 3', 'operating_system' => 'HarmonyOS'],
            ['brand' => 'Xiaomi', 'model' => 'Watch 2', 'operating_system' => 'Wear OS'],
            ['brand' => 'Apple', 'model' => 'Watch Series 9', 'operating_system' => 'watchOS'],
        ];

        foreach ($devices as &$device) {
            $device['is_active'] = true;
            $device['created_at'] = $now;
            $device['updated_at'] = $now;
        }
        unset($device);

        DB::table('device_models')->upsert(
            $devices,
            ['brand', 'model'],
            ['operating_system', 'is_active', 'updated_at']
        );

        /*
        |--------------------------------------------------------------------------
        | 3. PRODUCT CATALOGUE
        |--------------------------------------------------------------------------
        */

        $catalogue = [
            [
                'name' => 'Runner Pro Plan',
                'slug' => 'runner-pro-plan',
                'category' => 'Running',
                'short_description' => 'An 8-week running programme for everyday runners.',
                'price' => 12.99,
                'popularity' => 98,
                'featured' => true,
                'trending' => true,
                'new' => false,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265', 'Huawei|Watch GT 4'],
            ],
            [
                'name' => '5K Beginner Running Plan',
                'slug' => '5k-beginner-running-plan',
                'category' => 'Running',
                'short_description' => 'A beginner-friendly 6-week 5K running plan.',
                'price' => 8.99,
                'popularity' => 90,
                'featured' => true,
                'trending' => true,
                'new' => false,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Venu 3', 'Apple|Watch Series 9'],
            ],
            [
                'name' => 'Half-Marathon Builder',
                'slug' => 'half-marathon-builder',
                'category' => 'Running',
                'short_description' => 'A progressive endurance training programme.',
                'price' => 17.99,
                'popularity' => 87,
                'featured' => true,
                'trending' => false,
                'new' => false,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265'],
            ],
            [
                'name' => 'Trail Running Essentials',
                'slug' => 'trail-running-essentials',
                'category' => 'Running',
                'short_description' => 'Digital training resources for trail runners.',
                'price' => 11.49,
                'popularity' => 74,
                'featured' => false,
                'trending' => true,
                'new' => true,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265'],
            ],
            [
                'name' => 'Cycling Performance Pack',
                'slug' => 'cycling-performance-pack',
                'category' => 'Running',
                'short_description' => 'Training resources for cycling endurance.',
                'price' => 14.99,
                'popularity' => 81,
                'featured' => true,
                'trending' => false,
                'new' => false,
                'devices' => ['Garmin|Forerunner 265', 'Apple|Watch Series 9'],
            ],
            [
                'name' => 'Sprint Interval Sessions',
                'slug' => 'sprint-interval-sessions',
                'category' => 'Running',
                'short_description' => 'A collection of interval workouts.',
                'price' => 6.99,
                'popularity' => 69,
                'featured' => false,
                'trending' => false,
                'new' => true,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265'],
            ],
            [
                'name' => 'Strength at Home',
                'slug' => 'strength-at-home',
                'category' => 'Workout',
                'short_description' => 'A home strength training programme.',
                'price' => 9.99,
                'popularity' => 95,
                'featured' => true,
                'trending' => true,
                'new' => false,
                'devices' => ['Apple|Watch Series 9', 'Garmin|Venu 3', 'Xiaomi|Watch 2'],
            ],
            [
                'name' => 'Mobility and Recovery',
                'slug' => 'mobility-and-recovery',
                'category' => 'Workout',
                'short_description' => 'Digital mobility and recovery routines.',
                'price' => 7.99,
                'popularity' => 88,
                'featured' => false,
                'trending' => true,
                'new' => false,
                'devices' => ['Amazfit|Balance', 'Huawei|Watch Fit 3', 'Xiaomi|Watch 2'],
            ],
            [
                'name' => 'Core Stability Program',
                'slug' => 'core-stability-program',
                'category' => 'Workout',
                'short_description' => 'A progressive core training guide.',
                'price' => 8.49,
                'popularity' => 77,
                'featured' => false,
                'trending' => false,
                'new' => true,
                'devices' => ['Amazfit|Balance', 'Garmin|Venu 3'],
            ],
            [
                'name' => 'Dumbbell Fundamentals',
                'slug' => 'dumbbell-fundamentals',
                'category' => 'Workout',
                'short_description' => 'A guide to structured dumbbell workouts.',
                'price' => 10.99,
                'popularity' => 73,
                'featured' => false,
                'trending' => false,
                'new' => false,
                'devices' => ['Garmin|Venu 3', 'Apple|Watch Series 9'],
            ],
            [
                'name' => 'Full Body 30-Day Challenge',
                'slug' => 'full-body-30-day-challenge',
                'category' => 'Workout',
                'short_description' => 'A 30-day full-body workout challenge.',
                'price' => 13.99,
                'popularity' => 92,
                'featured' => true,
                'trending' => true,
                'new' => false,
                'devices' => ['Amazfit|Balance', 'Garmin|Forerunner 265', 'Huawei|Watch Fit 3'],
            ],
            [
                'name' => 'Smartwatch Face Collection',
                'slug' => 'smartwatch-face-collection',
                'category' => 'Smartwatch',
                'short_description' => 'A collection of modern digital watch faces.',
                'price' => 4.99,
                'popularity' => 96,
                'featured' => true,
                'trending' => true,
                'new' => true,
                'devices' => ['Amazfit|Cheetah', 'Amazfit|Balance', 'Huawei|Watch GT 4'],
            ],
            [
                'name' => 'Minimal AMOLED Watch Faces',
                'slug' => 'minimal-amoled-watch-faces',
                'category' => 'Smartwatch',
                'short_description' => 'Minimal digital watch face designs.',
                'price' => 3.99,
                'popularity' => 79,
                'featured' => false,
                'trending' => false,
                'new' => true,
                'devices' => ['Amazfit|Balance', 'Huawei|Watch GT 4'],
            ],
            [
                'name' => 'Running Data Dashboard',
                'slug' => 'running-data-dashboard',
                'category' => 'Fitness Apps',
                'short_description' => 'A digital running performance dashboard.',
                'price' => 10.49,
                'popularity' => 85,
                'featured' => true,
                'trending' => true,
                'new' => false,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265', 'Apple|Watch Series 9'],
            ],
            [
                'name' => 'Activity Goals Pack',
                'slug' => 'activity-goals-pack',
                'category' => 'Fitness Apps',
                'short_description' => 'Digital daily and weekly activity planning.',
                'price' => 5.99,
                'popularity' => 71,
                'featured' => false,
                'trending' => false,
                'new' => false,
                'devices' => ['Amazfit|Balance', 'Xiaomi|Watch 2', 'Huawei|Watch Fit 3'],
            ],
            [
                'name' => 'Fitness Analytics Guide',
                'slug' => 'fitness-analytics-guide',
                'category' => 'Fitness Apps',
                'short_description' => 'An introduction to fitness data and metrics.',
                'price' => 6.99,
                'popularity' => 83,
                'featured' => false,
                'trending' => true,
                'new' => true,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Venu 3', 'Xiaomi|Watch 2'],
            ],
            [
                'name' => 'Sleep and Recovery Guide',
                'slug' => 'sleep-and-recovery-guide',
                'category' => 'Fitness Apps',
                'short_description' => 'A digital guide to sleep and recovery metrics.',
                'price' => 7.49,
                'popularity' => 76,
                'featured' => false,
                'trending' => false,
                'new' => false,
                'devices' => ['Amazfit|Balance', 'Huawei|Watch GT 4', 'Apple|Watch Series 9'],
            ],
            [
                'name' => 'Heart Rate Training Guide',
                'slug' => 'heart-rate-training-guide',
                'category' => 'Fitness Apps',
                'short_description' => 'An educational guide to heart-rate training.',
                'price' => 8.99,
                'popularity' => 89,
                'featured' => true,
                'trending' => false,
                'new' => false,
                'devices' => ['Amazfit|Cheetah', 'Garmin|Forerunner 265', 'Huawei|Watch GT 4'],
            ],
            [
                'name' => 'Weekly Wellness Planner',
                'slug' => 'weekly-wellness-planner',
                'category' => 'Fitness Apps',
                'short_description' => 'A digital weekly fitness and activity planner.',
                'price' => 4.49,
                'popularity' => 64,
                'featured' => false,
                'trending' => false,
                'new' => true,
                'devices' => ['Apple|Watch Series 9', 'Xiaomi|Watch 2', 'Huawei|Watch Fit 3'],
            ],
            [
                'name' => 'Yoga and Flexibility Series',
                'slug' => 'yoga-and-flexibility-series',
                'category' => 'Workout',
                'short_description' => 'A collection of guided flexibility routines.',
                'price' => 9.49,
                'popularity' => 82,
                'featured' => false,
                'trending' => true,
                'new' => true,
                'devices' => ['Amazfit|Balance', 'Garmin|Venu 3', 'Apple|Watch Series 9'],
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | 4. SAVE PRODUCTS
        |--------------------------------------------------------------------------
        */

        $productRows = [];

        foreach ($catalogue as $product) {
            $productRows[] = [
                'name' => $product['name'],
                'slug' => $product['slug'],
                'category' => $product['category'],
                'short_description' => $product['short_description'],
                'description' => $product['short_description'] . ' This is fictional demonstration content created for FitMarket.',
                'image_url' => null,
                'is_featured' => $product['featured'],
                'is_trending' => $product['trending'],
                'is_new' => $product['new'],
                'is_active' => true,
                'popularity' => $product['popularity'],
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::table('products')->upsert(
            $productRows,
            ['slug'],
            [
                'name',
                'category',
                'short_description',
                'description',
                'is_featured',
                'is_trending',
                'is_new',
                'is_active',
                'popularity',
                'updated_at',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | 5. GET DATABASE IDS
        |--------------------------------------------------------------------------
        */

        $productIds = DB::table('products')->pluck('id', 'slug')->all();
        $sellerIds = DB::table('sellers')->pluck('id', 'slug')->all();

        $deviceIds = [];

        foreach (DB::table('device_models')->get() as $device) {
            $key = $device->brand . '|' . $device->model;
            $deviceIds[$key] = $device->id;
        }

        /*
        |--------------------------------------------------------------------------
        | 6. PRODUCT COMPATIBILITY
        |--------------------------------------------------------------------------
        */

        $compatibilityRows = [];

        foreach ($catalogue as $product) {
            foreach ($product['devices'] as $deviceKey) {
                if (!isset($deviceIds[$deviceKey])) {
                    continue;
                }

                $compatibilityRows[] = [
                    'product_id' => $productIds[$product['slug']],
                    'device_model_id' => $deviceIds[$deviceKey],
                    'is_compatible' => true,
                    'compatibility_notes' => 'Fictional demonstration data. Manufacturer compatibility has not been independently verified.',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        DB::table('product_compatibilities')->upsert(
            $compatibilityRows,
            ['product_id', 'device_model_id'],
            ['is_compatible', 'compatibility_notes', 'updated_at']
        );

        /*
        |--------------------------------------------------------------------------
        | 7. SELLER OFFERS
        |--------------------------------------------------------------------------
        */

        $sellerMultipliers = [
            'fitgear' => 1.00,
            'runhub' => 1.06,
            'activestore' => 1.03,
            'pulsedigital' => 0.98,
            'motionlab' => 1.09,
        ];

        $sellerSlugs = array_keys($sellerMultipliers);
        $offerRows = [];

        foreach ($catalogue as $index => $product) {
            $basePrice = $product['price'];

            $selectedSellers = [
                $sellerSlugs[$index % 5],
                $sellerSlugs[($index + 1) % 5],
                $sellerSlugs[($index + 3) % 5],
            ];

            foreach ($selectedSellers as $sellerSlug) {
                $offerRows[] = [
                    'product_id' => $productIds[$product['slug']],
                    'seller_id' => $sellerIds[$sellerSlug],
                    'price' => round($basePrice * $sellerMultipliers[$sellerSlug], 2),
                    'currency' => 'EUR',
                    'stock' => 25,
                    'delivery_type' => 'instant',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        DB::table('offers')->upsert(
            $offerRows,
            ['product_id', 'seller_id'],
            ['price', 'currency', 'stock', 'delivery_type', 'is_active', 'updated_at']
        );

        /*
        |--------------------------------------------------------------------------
        | 8. HOMEPAGE BANNERS
        |--------------------------------------------------------------------------
        */

        $banners = [
            [
                'title' => 'Find fitness products that fit your wearable.',
                'subtitle' => 'Explore training programmes and smartwatch content.',
                'image_url' => null,
                'button_text' => 'Explore products',
                'button_url' => '#store',
                'sort_order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Upgrade your training routine.',
                'subtitle' => 'Discover digital workout and running programmes.',
                'image_url' => null,
                'button_text' => 'Explore workouts',
                'button_url' => '#store',
                'sort_order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Explore smartwatch collections.',
                'subtitle' => 'Find digital content for compatible wearable devices.',
                'image_url' => null,
                'button_text' => 'Discover collection',
                'button_url' => '#store',
                'sort_order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        DB::table('homepage_banners')->delete();
        DB::table('homepage_banners')->insert($banners);

        /*
        |--------------------------------------------------------------------------
        | 9. SEEDING SUMMARY
        |--------------------------------------------------------------------------
        */

        $this->command->info('FitMarket data seeded successfully!');
        $this->command->info('Products: ' . count($productRows));
        $this->command->info('Sellers: ' . count($sellers));
        $this->command->info('Offers: ' . count($offerRows));
        $this->command->info('Devices: ' . count($devices));
        $this->command->info('Compatibility records: ' . count($compatibilityRows));
        $this->command->info('Homepage banners: ' . count($banners));
    }
}
