import { useState } from 'react';

// Props: user (may be null), onSubmit({ name, stars, text }) -> true when accepted
// A "controlled form": each input's value lives in React state.
export default function ReviewForm({ user, onSubmit }) {
  const [name, setName] = useState('');
  const [stars, setStars] = useState(5);
  const [text, setText] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const accepted = onSubmit({ name: name.trim() || (user ? user.name : ''), stars, text: text.trim() });
    if (accepted) setText(''); // clear only the text, like the original page
  };

  return (
    <div className="card rcard">
      <form className="card-body p-4" onSubmit={submit}>
        <h5 className="card-title mb-3">Write a review</h5>
        <div className="mb-2">
          <input className="form-control" placeholder="Your name" aria-label="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="mb-2">
          <select className="form-select" aria-label="Stars" value={stars} onChange={(e) => setStars(Number(e.target.value))}>
            <option value={5}>★★★★★ (5)</option>
            <option value={4}>★★★★☆ (4)</option>
            <option value={3}>★★★☆☆ (3)</option>
            <option value={2}>★★☆☆☆ (2)</option>
            <option value={1}>★☆☆☆☆ (1)</option>
          </select>
        </div>
        <div className="mb-3">
          <textarea className="form-control" rows={3} placeholder="Your review" aria-label="Your review" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit">Submit</button>
      </form>
    </div>
  );
}
