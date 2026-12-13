// Shared two-column card for the sign up / log in pages.
// Props: emoji, heading, blurb, children (the form), footer
export default function AuthLayout({ emoji, heading, blurb, children }) {
  return (
    <div className="container py-5" style={{ maxWidth: 860 }}>
      <div className="auth-card row g-0 overflow-hidden">
        <div className="col-md-5 auth-side p-4 p-md-5 d-flex flex-column justify-content-center text-center">
          <div style={{ fontSize: '4rem' }}>{emoji}</div>
          <h3 className="fw-bold mt-2">{heading}</h3>
          <p className="opacity-75 mb-0">{blurb}</p>
        </div>
        <div className="col-md-7 p-4 p-md-5">{children}</div>
      </div>
    </div>
  );
}
