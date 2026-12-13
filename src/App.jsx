// App = the root component. It owns the shared STATE and passes it down to the children as props
// ("lifting state up"). Children never change this state directly; they call the handler functions
// (onAdd, onChangeQty, ...) that App gives them.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_REVIEWS, PRODUCTS } from './data/products';
import { useLocalStorage } from './hooks/useLocalStorage';
import { money } from './utils/format';
import Navbar from './components/Navbar';
import Toasts from './components/Toasts';
import Hero from './components/Hero';
import ProductList from './components/ProductList';
import ReviewsSection from './components/ReviewsSection';
import SignupForm from './components/SignupForm';
import LoginForm from './components/LoginForm';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import OrderDone from './components/OrderDone';
import Footer from './components/Footer';

export default function App() {
  // ---- persistent state (useState + localStorage) ----
  const [users, setUsers] = useLocalStorage('users', []);          // [{ name, email, pass }]
  const [user, setUser] = useLocalStorage('user', null);           // logged-in user or null
  const [cart, setCart] = useLocalStorage('cart', []);             // [{ id, qty }]
  const [reviews, setReviews] = useLocalStorage('reviews', INITIAL_REVIEWS);

  // ---- UI state ----
  const [view, setView] = useState('home');                        // home | login | signup | cart | checkout | done
  const [scrollTarget, setScrollTarget] = useState(null);          // section id to scroll to after navigating
  const [toasts, setToasts] = useState([]);                        // [{ id, msg, type }]
  const [lastOrder, setLastOrder] = useState(null);                // shown on the "thank you" page
  const nextToastId = useRef(1);

  // ---- derived values (calculated from state, NOT stored in state) ----
  const lines = useMemo(
    () => cart.map((c) => ({ ...PRODUCTS.find((p) => p.id === c.id), qty: c.qty })),
    [cart]
  );
  const total = useMemo(() => lines.reduce((sum, l) => sum + l.price * l.qty, 0), [lines]);
  const cartCount = useMemo(() => cart.reduce((sum, c) => sum + c.qty, 0), [cart]);

  // ---- helpers ----
  const flash = useCallback((msg, type = 'success') => {
    const id = nextToastId.current++;
    setToasts((list) => [...list, { id, msg, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 2800);
  }, []);

  const show = useCallback((name, anchor = null) => {
    setView(name);
    setScrollTarget(anchor);
  }, []);

  // Side effect: after the view (or anchor) changes, scroll to the section or to the top.
  useEffect(() => {
    if (scrollTarget) document.getElementById(scrollTarget)?.scrollIntoView?.({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [view, scrollTarget]);

  // ---- auth handlers ----
  const signup = ({ name, email, pass }) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !/^\S+@\S+\.\S+$/.test(cleanEmail)) return flash('Enter a name and a valid email.', 'danger');
    if (pass.length < 6) return flash('Password must be at least 6 characters.', 'danger');
    if (users.some((u) => u.email === cleanEmail)) return flash('That email is already registered.', 'danger');
    setUsers([...users, { name: cleanName, email: cleanEmail, pass }]);
    setUser({ name: cleanName, email: cleanEmail });
    show('home');
    flash(`Account created. Welcome, ${cleanName}!`);
  };

  const login = ({ email, pass }) => {
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.pass === pass);
    if (!found) return flash('Wrong email or password.', 'danger');
    setUser({ name: found.name, email: found.email });
    show('home');
    flash(`Welcome back, ${found.name}!`);
  };

  const logout = () => {
    setUser(null);
    show('home');
    flash('Logged out.', 'info');
  };

  // ---- cart handlers (always create NEW arrays/objects; never mutate state) ----
  const addToCart = (id) => {
    setCart((current) =>
      current.some((c) => c.id === id)
        ? current.map((c) => (c.id === id ? { ...c, qty: c.qty + 1 } : c))
        : [...current, { id, qty: 1 }]
    );
    flash(`${PRODUCTS.find((p) => p.id === id).name} added to cart.`);
  };

  const changeQty = (id, delta) => {
    setCart((current) =>
      current
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty >= 1) // going below 1 removes the item
    );
  };

  const removeItem = (id) => setCart((current) => current.filter((c) => c.id !== id));

  // ---- reviews ----
  const addReview = ({ name, stars, text }) => {
    if (!name || !text) {
      flash('Please add your name and a review.', 'danger');
      return false;
    }
    setReviews((current) => [{ id: Date.now(), name, stars, text }, ...current]); // newest first
    flash('Thanks for your review!');
    return true;
  };

  // ---- checkout ----
  const goCheckout = () => {
    if (!user) {
      flash('Please log in to check out.', 'warning');
      return show('login');
    }
    show('checkout');
  };

  const placeOrder = ({ name, address, city, phone }) => {
    if (cart.length === 0) return flash('Your cart is empty.', 'danger');
    if (![name, address, city, phone].every((v) => v.trim())) return flash('Please fill in all shipping fields.', 'danger');
    setLastOrder({ orderNo: `ORD-${String(Date.now()).slice(-6)}`, amount: total, address: address.trim(), city: city.trim() });
    setCart([]);
    show('done');
  };

  // ---- which page to show ----
  let page;
  if (view === 'signup') page = <SignupForm onSignup={signup} onNavigate={show} />;
  else if (view === 'login') page = <LoginForm onLogin={login} onNavigate={show} />;
  else if (view === 'cart') page = <Cart lines={lines} total={total} onChangeQty={changeQty} onRemove={removeItem} onCheckout={goCheckout} onNavigate={show} />;
  else if (view === 'checkout') page = <Checkout user={user} lines={lines} total={total} onPlaceOrder={placeOrder} />;
  else if (view === 'done') page = <OrderDone order={lastOrder} onNavigate={show} />;
  else page = (
    <>
      <Hero onNavigate={show} />
      <ProductList onAdd={addToCart} />
      <ReviewsSection reviews={reviews} user={user} onAddReview={addReview} />
    </>
  );

  return (
    <>
      <Navbar user={user} cartCount={cartCount} onNavigate={show} onLogout={logout} />
      <Toasts toasts={toasts} />
      <main key={view} className="view-enter">{page}</main>
      <Footer />
    </>
  );
}
