import { money } from '../utils/format';

// Props: order = { orderNo, amount, address, city }, onNavigate
export default function OrderDone({ order, onNavigate }) {
  return (
    <div className="container py-5 text-center">
      <div className="display-1">🎉</div>
      <h2 className="fw-bold">Thank you for your order!</h2>
      {order && (
        <p className="text-body-secondary">
          Order {order.orderNo} for {money(order.amount)} will be shipped to {order.address}, {order.city}.
        </p>
      )}
      <button className="btn btn-primary" onClick={() => onNavigate('home')}>Continue shopping</button>
    </div>
  );
}
