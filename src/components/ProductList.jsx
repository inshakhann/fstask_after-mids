import { useState } from 'react';
import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';

const TAGS = ['All', ...new Set(PRODUCTS.map((p) => p.tag))];

// Props: onAdd(productId)
export default function ProductList({ onAdd }) {
  // Local UI state: which category filter is selected, and the search text.
  const [tag, setTag] = useState('All');
  const [search, setSearch] = useState('');

  const visible = PRODUCTS.filter(
    (p) => (tag === 'All' || p.tag === tag) && p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <section className="container py-5" id="products">
      <h2 className="section-title mb-4">Featured Products</h2>
      <div className="d-flex flex-wrap gap-2 align-items-center mb-4">
        {TAGS.map((t) => (
          <button key={t} className={`btn btn-sm ${t === tag ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setTag(t)}>{t}</button>
        ))}
        <input className="form-control form-control-sm ms-auto" style={{ maxWidth: 220 }} placeholder="Search products…" aria-label="Search products"
               value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="row g-4">
        {visible.map((p) => <ProductCard key={p.id} product={p} onAdd={onAdd} />)}
        {visible.length === 0 && <p className="text-body-secondary">No products match your filter.</p>}
      </div>
    </section>
  );
}
