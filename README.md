
# Northfield Goods – NestJS + TypeORM + PostgreSQL (Lab 10)

## 1. Create the Database in pgAdmin 4

1. Open **pgAdmin 4** and enter your master password if asked.
2. In the left tree, expand **Servers** and click your server (e.g. *PostgreSQL 16*). Enter the `postgres` password (`admin123`) if prompted.
3. Right-click **Databases** → **Create** → **Database…**
4. In the **General** tab:
   - Database: `nest_ecommerce`
   - Owner: `postgres`
5. Click **Save**. `nest_ecommerce` now appears under *Databases*.
6. Tables are created automatically on first start (`synchronize: true`). To view them: `nest_ecommerce` → Schemas → public → Tables (right-click → Refresh).

Alternatively, open Query Tool on `postgres` and run:

```sql
CREATE DATABASE nest_ecommerce;
```

## 2. Run the Project

```bash
npm install
npm run setup:env
npm run start:dev
```

The application will run at:

`http://localhost:3000/api`

On first start, the app seeds demo users, 8 products, and 4 reviews:

- Demo user: `demo@northfield.com / demo123`
- Admin user: `admin@northfield.com / admin123`

Seeding is skipped if data already exists.

If your PostgreSQL password or port differs, edit `.env`.

## 3. Entities (`src/common/entities.ts`)

- `users`
- `products`
- `cart_items`
- `orders` (items stored as JSONB)
- `reviews`
- `refresh_sessions`

## 4. API Endpoints (Prefix: `/api`)

### Authentication
- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

### Products
- `GET /products?category=`
- `GET /categories`
- `GET /products/:id`

### Reviews
- `GET /reviews?limit=`
- `GET|POST /products/:id/reviews`
- `DELETE /reviews/:id`

### Cart (Bearer Token Required)
- `GET /cart`
- `POST /cart/items`
- `PATCH|DELETE /cart/items/:productId`
- `DELETE /cart`

### Orders (Bearer Token Required)
- `POST /orders`
- `GET /orders`
- `GET /orders/:id`
