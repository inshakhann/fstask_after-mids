import { useState } from 'react';
import AuthLayout from './AuthLayout';

// Props: onLogin({ email, pass }), onNavigate
export default function LoginForm({ onLogin, onNavigate }) {
  const [form, setForm] = useState({ email: '', pass: '' });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <AuthLayout emoji="👋" heading="Welcome back" blurb="Log in to see your cart and finish your order.">
      <form onSubmit={(e) => { e.preventDefault(); onLogin(form); }}>
        <h3 className="fw-bold mb-4">Log in</h3>
        <div className="mb-3"><label className="form-label" htmlFor="liEmail">Email</label>
          <input id="liEmail" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={set('email')} /></div>
        <div className="mb-4"><label className="form-label" htmlFor="liPass">Password</label>
          <input id="liPass" type="password" className="form-control" placeholder="Your password" value={form.pass} onChange={set('pass')} /></div>
        <button className="btn btn-primary w-100 py-2" type="submit">Log in</button>
        <p className="mt-3 mb-0 small text-center">New here? <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('signup'); }}>Sign up</a></p>
      </form>
    </AuthLayout>
  );
}
