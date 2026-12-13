import { useState } from 'react';
import { initial } from '../utils/format';

// Props: user, cartCount, onNavigate(view, anchor), onLogout
export default function Navbar({ user, cartCount, onNavigate, onLogout }) {
  // Local UI state: is the mobile menu open?
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (view, anchor) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <nav className="navbar navbar-expand-md sticky-top shadow-sm">
      <div className="container">
        <a className="navbar-brand brand fs-4" href="#" onClick={go('home')}>🛍️ ShopEasy</a>
        <button className="navbar-toggler border-0 shadow-none" aria-label="Toggle menu" onClick={() => setMenuOpen((open) => !open)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`navbar-collapse collapse${menuOpen ? ' show' : ''}`}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><a className="nav-link" href="#" onClick={go('home')}>Home</a></li>
            <li className="nav-item"><a className="nav-link" href="#" onClick={go('home', 'products')}>Products</a></li>
            <li className="nav-item"><a className="nav-link" href="#" onClick={go('home', 'reviews')}>Reviews</a></li>
          </ul>
          <div className="d-flex align-items-center gap-2">
            {user ? (
              <>
                <span className="avatar d-flex align-items-center justify-content-center small">{initial(user.name)}</span>
                <span className="small fw-medium d-none d-lg-inline">{user.name}</span>
                <button className="btn btn-sm btn-outline-secondary" onClick={onLogout}>Log out</button>
              </>
            ) : (
              <>
                <button className="btn btn-sm btn-outline-secondary" onClick={go('login')}>Log in</button>
                <button className="btn btn-sm btn-primary" onClick={go('signup')}>Sign up</button>
              </>
            )}
          </div>
          <button className="btn btn-dark ms-md-2 mt-2 mt-md-0" onClick={go('cart')}>
            🛒 Cart <span className="badge bg-danger" data-testid="cart-count">{cartCount}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
