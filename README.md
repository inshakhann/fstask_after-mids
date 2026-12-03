# Northfield Goods – NestJS + TypeORM + PostgreSQL (Lab 10)

## 1. Create the database in pgAdmin 4
1. Open **pgAdmin 4** and enter your master password if asked.
2. In the left tree expand **Servers** and click your server (e.g. *PostgreSQL 16*). Enter the `postgres` password (`admin123`) if prompted.
3. Right-click **Databases** → **Create** → **Database…**
4. **General** tab: Database = `nest_ecommerce`, Owner = `postgres`.
5. Click **Save**. `nest_ecommerce` now appears under *Databases*.
6. Tables are created automatically on first start (`synchronize: true`). To view them: `nest_ecommerce` → Schemas → public → Tables (right-click → Refresh).

(Alternative: right-click `nest_ecommerce`… or open Query Tool on `postgres` and run `CREATE DATABASE nest_ecommerce;`)

## 2. Run
```
npm install
npm run setup:env      # copies .env.example -> .env (user postgres, password admin123, db nest_ecommerce)
npm run start:dev      # http://localhost:3000/api
```
On first start the app seeds: demo users (`demo@northfield.com / demo123`, `admin@northfield.com / admin123`), 8 products and 4 reviews. Seeding is skipped if data already exists.

If your Postgres password/port differs, edit `.env`.

## Entities (`src/common/entities.ts`)
`users`, `products`, `cart_items`, `orders` (items stored as JSONB), `reviews`, `refresh_sessions`.

## Endpoints (prefix `/api`)
Auth: `POST /auth/signup | /auth/login | /auth/refresh | /auth/logout`, `GET /auth/me`
Products: `GET /products?category=`, `GET /categories`, `GET /products/:id`
Reviews: `GET /reviews?limit=`, `GET|POST /products/:id/reviews`, `DELETE /reviews/:id`
Cart (Bearer token): `GET /cart`, `POST /cart/items`, `PATCH|DELETE /cart/items/:productId`, `DELETE /cart`
Orders (Bearer token): `POST /orders`, `GET /orders`, `GET /orders/:id`
