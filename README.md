# WEARCIRCUIT

**Your tech. Your training. All in sync.**

WEARCIRCUIT is a wearable-focused digital marketplace built with Laravel, React and TypeScript. It allows customers to discover digital fitness products, compare seller offers, explore smartwatch compatibility, manage shopping carts and access their digital purchases.

The project demonstrates a full-stack marketplace experience, including product discovery, seller comparison, customer accounts, checkout and digital delivery.

## Features

### 1. Marketplace Homepage

- Branded WEARCIRCUIT homepage
- Featured products, trending products and deals
- Product categories and discovery sections
- Responsive marketplace interface

### 2. Product Catalogue and Search

- Product search with typo tolerance
- Category filtering
- Wearable brand filtering
- Price and popularity sorting
- Individual product detail pages

### 3. Multiple Sellers

- Multiple seller offers for individual products
- Seller comparison
- Offer pricing and availability
- Seller ratings and reviews

### 4. Smart Device Compatibility

- Compatibility information by wearable device
- Amazfit, Garmin, Huawei, Xiaomi and Apple brands
- Device model information
- Compatibility-focused product discovery

### 5. Shopping Cart

- Add products from selected seller offers
- Persistent browser-based cart
- Quantity management
- Remove individual products
- Automatic order total calculation

### 6. Checkout and Digital Delivery

- Dedicated checkout review step
- Final order and price summary
- Simulated demo payment
- Server-side price and stock validation
- Order creation and stock reduction
- Generated digital activation codes
- Order confirmation and digital delivery

### 7. Customer Accounts

- Customer registration and login
- Password reset functionality
- Email verification functionality
- Two-factor authentication support
- Profile and security settings
- Appearance preferences
- Customer order history
- Digital activation code access

## Technology Stack

| Area                 | Technologies                |
| -------------------- | --------------------------- |
| Frontend             | React, TypeScript           |
| UI and Styling       | Tailwind CSS                |
| Frontend Integration | Inertia.js                  |
| Backend              | PHP, Laravel 13             |
| Database             | SQLite                      |
| Build Tooling        | Vite                        |
| Testing              | Pest, Laravel Feature Tests |

## Getting Started

### Requirements

- PHP and required Laravel extensions
- Composer
- Node.js and npm
- SQLite

### 1. Clone the repository

```powershell
git clone https://github.com/RohanRog/wearcircuit.git
cd wearcircuit
```

### 2. Install dependencies

```powershell
composer install
npm install
```

### 3. Configure the environment

```powershell
Copy-Item .env.example .env
```

Create the SQLite database file when it does not already exist:

```powershell
if (-not (Test-Path .\database\database.sqlite)) {
    New-Item -ItemType File -Path .\database\database.sqlite | Out-Null
}
```

Generate the application key:

```powershell
php artisan key:generate
```

### 4. Run database migrations

```powershell
php artisan migrate
```

### 5. Start the application

```powershell
composer run dev
```

Open the local application:

http://127.0.0.1:8000

## Testing

Run the backend test suite:

```powershell
php artisan test
```

Build the frontend for production:

```powershell
npm run build
```

The latest verified local test run completed with **47 passing tests and 176 assertions**.

## Checkout Demonstration

WEARCIRCUIT uses a simulated checkout for demonstration purposes.

The checkout flow includes:

1. Shopping cart review
2. Final order review
3. Demo payment selection
4. Order placement
5. Order confirmation
6. Digital activation code delivery

**No real payment is processed.** Generated activation codes are sample data and are not genuine commercial product licences.

Product listings, seller information, ratings, compatibility records and generated activation codes are demonstration content.

## Project Purpose

WEARCIRCUIT demonstrates the development of a full-stack digital marketplace with a focus on wearable technology, product compatibility, seller comparison and digital product delivery.

The project combines a React and TypeScript frontend with a Laravel backend and SQLite database.
