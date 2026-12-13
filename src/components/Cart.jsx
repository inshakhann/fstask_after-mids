import { money } from '../utils/format';
import CartItem from './CartItem';

// Props: lines, total, onChangeQty, onRemove, onCheckout, onNavigate
export default function Cart({ lines, total, onChangeQty, onRemove, onCheckout, onNavigate }) {
  return (
    <div className="container py-5">
      <h2 className="section-title mb-4">Your Cart</h2>
      {lines.length === 0 ? (
        <div className="panel text-center p-5">
          <div className="display-3">🛒</div>
          <h5 className="mt-2">Your cart is empty</h5>
          <button className="btn btn-primary mt-2" onClick={() => onNavigate('home', 'products')}>Browse products</button>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="panel p-2 p-md-3">
              {lines.map((line) => <CartItem key={line.id} line={line} onChangeQty={onChangeQty} onRemove={onRemove} />)}
            </div>
          </div>
          <div className="col-lg-4">
            <div className="panel p-4">
              <h5 className="mb-3">Order summary</h5>
              <div className="d-flex justify-content-between mb-2"><span className="text-body-secondary">Subtotal</span><span>{money(total)}</span></div>
              <div className="d-flex justify-content-between mb-3"><span className="text-body-secondary">Shipping</span><span className="text-success">Free</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold mb-3"><span>Total</span><span data-testid="cart-total">{money(total)}</span></div>
              <button className="btn btn-primary w-100 py-2 mb-2" onClick={onCheckout}>Proceed to checkout</button>
              <button className="btn btn-outline-secondary w-100" onClick={() => onNavigate('home', 'products')}>Keep shopping</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
