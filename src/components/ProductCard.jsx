import { money } from '../utils/format';
import Stars from './Stars';

// Props: product, onAdd(productId)
export default function ProductCard({ product, onAdd }) {
  const [g1, g2] = product.g;
  return (
    <div className="col-6 col-md-4 col-lg-3">
      <div className="card pcard h-100">
        <div className="pimg d-flex align-items-center justify-content-center" style={{ '--g1': g1, '--g2': g2 }}>
          <span className="badge rounded-pill text-bg-light">{product.tag}</span>
          <span className="emoji">{product.icon}</span>
        </div>
        <div className="card-body d-flex flex-column">
          <h6 className="card-title fw-semibold mb-1">{product.name}</h6>
          <div className="mb-2"><Stars value={product.r} /></div>
          <div className="d-flex justify-content-between align-items-center mt-auto">
            <span className="fw-bold fs-5">{money(product.price)}</span>
            <button className="btn btn-primary btn-sm px-3" onClick={() => onAdd(product.id)} aria-label={`Add ${product.name} to cart`}>+ Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
