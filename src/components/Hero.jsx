// Props: onNavigate(view, anchor)
export default function Hero({ onNavigate }) {
  return (
    <>
      <section className="hero py-5">
        <div className="container py-md-4">
          <div className="row align-items-center g-4">
            <div className="col-md-7 text-center text-md-start">
              <span className="badge rounded-pill text-bg-light mb-3 px-3 py-2">✨ New season deals</span>
              <h1 className="display-4 fw-bold mb-3">Shop smarter,<br />live better.</h1>
              <p className="lead opacity-75 mb-4">Quality products at friendly prices, delivered to your door.</p>
              <button className="btn btn-light btn-lg px-4 me-2" onClick={() => onNavigate('home', 'products')}>Shop now</button>
              <button className="btn btn-outline-light btn-lg px-4" onClick={() => onNavigate('home', 'reviews')}>Reviews</button>
            </div>
            <div className="col-md-5 text-center d-none d-md-block"><div className="hero-emoji">🛍️</div></div>
          </div>
        </div>
      </section>

      <div className="container position-relative" style={{ marginTop: -28, zIndex: 2 }}>
        <div className="row g-3">
          {[
            ['🚚', 'Free delivery', 'On orders over $50'],
            ['🔒', 'Secure checkout', 'Your details stay safe'],
            ['↩️', 'Easy returns', '30-day guarantee']
          ].map(([icon, title, text]) => (
            <div className="col-md-4" key={title}>
              <div className="feature p-3 d-flex align-items-center gap-3">
                <span className="fs-2">{icon}</span>
                <div><strong>{title}</strong><div className="small text-body-secondary">{text}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
