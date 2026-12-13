import { useState } from 'react';
import { money } from '../utils/format';

// Props: user, lines, total, onPlaceOrder({ name, address, city, phone, payment })
export default function Checkout({ user, lines, total, onPlaceOrder }) {
  const [form, setForm] = useState({ name: user ? user.name : '', address: '', city: '', phone: '' });
  const [payment, setPayment] = useState('cod');
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="container py-5">
      <h2 className="section-title mb-4">Checkout</h2>
      <div className="row g-4">
        <div className="col-md-7">
          <form className="panel p-4" onSubmit={(e) => { e.preventDefault(); onPlaceOrder({ ...form, payment }); }}>
            <h5 className="mb-3">Shipping details</h5>
            <div className="mb-3"><label className="form-label" htmlFor="coName">Full name</label>
              <input id="coName" className="form-control" value={form.name} onChange={set('name')} /></div>
            <div className="mb-3"><label className="form-label" htmlFor="coAddr">Address</label>
              <input id="coAddr" className="form-control" value={form.address} onChange={set('address')} /></div>
            <div className="row">
              <div className="col mb-3"><label className="form-label" htmlFor="coCity">City</label>
                <input id="coCity" className="form-control" value={form.city} onChange={set('city')} /></div>
              <div className="col mb-3"><label className="form-label" htmlFor="coPhone">Phone</label>
                <input id="coPhone" className="form-control" value={form.phone} onChange={set('phone')} /></div>
            </div>
            <label className="form-label">Payment</label>
            <div className="form-check">
              <input className="form-check-input" type="radio" name="pay" id="p1" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
              <label className="form-check-label" htmlFor="p1">Cash on delivery</label>
            </div>
            <div className="form-check mb-3">
              <input className="form-check-input" type="radio" name="pay" id="p2" checked={payment === 'card'} onChange={() => setPayment('card')} />
              <label className="form-check-label" htmlFor="p2">Card (demo only)</label>
            </div>
            <button className="btn btn-primary btn-lg px-4" type="submit">Place order</button>
          </form>
        </div>
        <div className="col-md-5">
          <div className="panel p-4">
            <h5 className="mb-3">Order summary</h5>
            <ul className="list-group list-group-flush mb-2">
              {lines.map((l) => (
                <li key={l.id} className="list-group-item d-flex justify-content-between px-0">
                  <span>{l.name} × {l.qty}</span><span>{money(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between fw-bold"><span>Total</span><span>{money(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
