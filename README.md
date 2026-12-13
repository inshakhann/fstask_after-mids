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
