import { money } from '../utils/format';

// Props: line = { id, name, icon, price, qty }, onChangeQty(id, delta), onRemove(id)
export default function CartItem({ line, onChangeQty, onRemove }) {
  return (
    <div className="d-flex align-items-center gap-3 p-2 border-bottom" data-testid={`cart-line-${line.id}`}>
      <div className="cart-ico d-flex align-items-center justify-content-center flex-shrink-0">{line.icon}</div>
      <div className="flex-grow-1">
        <div className="fw-semibold">{line.name}</div>
        <div className="small text-body-secondary">{money(line.price)} each</div>
      </div>
      <div className="input-group input-group-sm qty">
        <button className="btn btn-outline-secondary" aria-label={`Decrease ${line.name}`} onClick={() => onChangeQty(line.id, -1)}>−</button>
        <span className="form-control text-center px-0" data-testid={`qty-${line.id}`}>{line.qty}</span>
        <button className="btn btn-outline-secondary" aria-label={`Increase ${line.name}`} onClick={() => onChangeQty(line.id, 1)}>+</button>
      </div>
      <div className="fw-bold text-end" style={{ width: 75 }}>{money(line.price * line.qty)}</div>
      <button className="btn btn-sm btn-light text-danger" title="Remove" aria-label={`Remove ${line.name}`} onClick={() => onRemove(line.id)}>✕</button>
    </div>
  );
}
