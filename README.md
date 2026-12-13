<<<<<<< HEAD
# ShopEasy - React version (components + state)

The Lab 3 `store.html` rebuilt as a React app (Vite). Same pages, same look (Bootstrap), same behaviour:
products, cart, sign up / log in, reviews, checkout. Data is saved in the browser (localStorage).

```
npm install
npm run dev        # http://localhost:5173
npm test           # 8 tests (Vitest + React Testing Library)
npm run build      # production build in dist/
```

## Component tree
```
App                      <- owns the shared state, passes it down as props
├─ Navbar                (user, cartCount)             local state: menuOpen
├─ Toasts                (toasts)
└─ <main> shows ONE page, chosen by the `view` state:
   ├─ home:     Hero, ProductList -> ProductCard -> Stars
   │            ReviewsSection -> ReviewList + ReviewForm
   ├─ signup:   SignupForm  (AuthLayout)                local state: form
   ├─ login:    LoginForm   (AuthLayout)                local state: form
   ├─ cart:     Cart -> CartItem
   ├─ checkout: Checkout                                local state: form, payment
   └─ done:     OrderDone
└─ Footer
```

## Where state is used
| State | Where | Type |
|---|---|---|
| `users`, `user`, `cart`, `reviews` | `App` via `useLocalStorage` (a custom hook built on `useState` + `useEffect`) | data, survives reload |
| `view`, `scrollTarget`, `toasts`, `lastOrder` | `App` (`useState`) | UI state |
| `menuOpen` | `Navbar` | UI state |
| `tag`, `search` | `ProductList` | filter state |
| `name`, `stars`, `text` | `ReviewForm` | controlled form inputs |
| `form` (+ `payment`) | `SignupForm`, `LoginForm`, `Checkout` | controlled form inputs |

Ideas shown in the code:
- **Props down, handlers up:** children get data and callback functions (`onAdd`, `onChangeQty`, ...) from `App`; they never change shared state themselves ("lifting state up").
- **Never mutate state:** cart updates build new arrays (`map`, `filter`, spread) and use the functional form `setCart(current => ...)`.
- **Derived values are not state:** `lines`, `total` and `cartCount` are calculated from `cart` with `useMemo`.
- **Controlled inputs:** every input's `value` comes from state and `onChange` updates it.
- **useEffect:** saves to localStorage after each change; scrolls to the page top or section after navigation.
- **Keys:** lists use stable `key`s (`product.id`, `review.id`).

## Notes
- Like the original page, passwords are stored in plain text in localStorage: fine for a demo, never for a real shop. The Nest/PostgreSQL API is the place for real accounts.
- `src/data/products.js` holds the catalogue; to use a backend later, replace it and the `useLocalStorage` calls with `fetch` calls inside `useEffect`.
=======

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
>>>>>>> bc8c3e16f47b7b6998aadcba0b6affb641259a4a
