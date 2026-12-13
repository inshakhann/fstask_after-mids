import { useState } from 'react';
import AuthLayout from './AuthLayout';

// Props: onSignup({ name, email, pass }), onNavigate
export default function SignupForm({ onSignup, onNavigate }) {
  const [form, setForm] = useState({ name: '', email: '', pass: '' });
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value })); // update ONE field, keep the rest

  return (
    <AuthLayout emoji="🎉" heading="Join ShopEasy" blurb="Create an account to check out faster and leave reviews.">
      <form onSubmit={(e) => { e.preventDefault(); onSignup(form); }}>
        <h3 className="fw-bold mb-4">Create account</h3>
        <div className="mb-3"><label className="form-label" htmlFor="suName">Name</label>
          <input id="suName" className="form-control" placeholder="Your name" value={form.name} onChange={set('name')} /></div>
        <div className="mb-3"><label className="form-label" htmlFor="suEmail">Email</label>
          <input id="suEmail" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={set('email')} /></div>
        <div className="mb-4"><label className="form-label" htmlFor="suPass">Password</label>
          <input id="suPass" type="password" className="form-control" placeholder="At least 6 characters" value={form.pass} onChange={set('pass')} /></div>
        <button className="btn btn-primary w-100 py-2" type="submit">Sign up</button>
        <p className="mt-3 mb-0 small text-center">Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('login'); }}>Log in</a></p>
      </form>
    </AuthLayout>
  );
}
