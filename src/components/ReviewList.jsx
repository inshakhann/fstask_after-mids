import { initial } from '../utils/format';
import Stars from './Stars';

// Props: reviews = [{ id, name, stars, text }]
export default function ReviewList({ reviews }) {
  return (
    <div className="vstack gap-3">
      {reviews.map((r) => (
        <div className="card rcard" key={r.id}>
          <div className="card-body d-flex gap-3">
            <span className="avatar d-flex align-items-center justify-content-center flex-shrink-0">{initial(r.name)}</span>
            <div>
              <div className="d-flex gap-2 align-items-center"><strong>{r.name}</strong><Stars value={r.stars} /></div>
              <p className="mb-0 mt-1 text-body-secondary">{r.text}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
