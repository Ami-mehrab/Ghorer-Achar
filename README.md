# Achar Commerce

A single Laravel application for the Achar storefront and store administration. The UI uses the official React starter kit, Inertia, React, TypeScript, and Tailwind; commerce operations are implemented in Laravel controllers, form requests, actions, services, and Eloquent models.

## Local setup

1. Install PHP/Composer dependencies and JavaScript dependencies:

    ```sh
    composer install
    npm install
    ```

2. Copy `.env.example` to `.env`, generate the application key, and configure MySQL:

    ```dotenv
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=achar_commerce
    DB_USERNAME=root
    DB_PASSWORD=
    ```

    Generate the key with `php artisan key:generate`.

    Clear cached connection configuration after changing database settings:

    ```sh
    php artisan config:clear
    ```

    Create the `achar_commerce` database in MySQL before migrating. `DB_DATABASE=achar_commerce` is a database name for MySQL, not a valid SQLite file path. If using SQLite instead, set `DB_CONNECTION=sqlite` and `DB_DATABASE` to the absolute path of an existing SQLite file.

3. Run migrations and load starter catalog/settings/roles:

    ```sh
    php artisan migrate --seed
    php artisan storage:link
    ```

4. Start the Laravel and Vite development servers:

    ```sh
    composer run dev
    ```

## First administrator

Create an account through the normal registration flow, verify its email, then grant the seeded administrator role to that existing account:

```sh
php artisan commerce:assign-admin-role admin@example.com
```

The command does not create accounts or set passwords. Staff roles and permissions are managed at `/admin/staff`; only an administrator can manage staff roles. Do not assign administrator access to an unverified or untrusted account.

## Commerce behavior

- Catalog prices, discounts, inventory, delivery charges, and order totals are stored as integer poisha (100 poisha = 1 BDT).
- Guests and signed-in customers can use a session-backed cart; signed-in carts merge guest items when the customer authenticates.
- Checkout accepts Cash on Delivery only. Stock and coupon usage are protected by database transactions and row locks. Orders snapshot product/variant names and prices.
- Order cancellation releases reserved stock; delivery consumes the reservation and marks the Cash on Delivery payment collected.
- Product reviews require a delivered purchase and remain pending until moderated.
- Online payment is intentionally not enabled. `PaymentGateway` defines the initiation and webhook-verification boundary; add a provider-specific implementation and bind it in `AppServiceProvider` only after implementing provider signature verification, idempotency, and reconciliation.
- Admin routes require authentication, verified email, and the relevant seeded permission.

## Verification

```sh
php artisan test --compact
vendor/bin/pint --dirty --format agent
npm run types:check
npm run build
```

Feature tests use the configured test database and do not migrate or seed the live MySQL database.
