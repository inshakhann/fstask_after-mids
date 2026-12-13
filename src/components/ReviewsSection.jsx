import ReviewList from './ReviewList';
import ReviewForm from './ReviewForm';

// Props: reviews, user, onAddReview
export default function ReviewsSection({ reviews, user, onAddReview }) {
  return (
    <section className="py-5" id="reviews" style={{ background: '#eceefb' }}>
      <div className="container">
        <h2 className="section-title mb-4">What customers say</h2>
        <div className="row g-4">
          <div className="col-md-7"><ReviewList reviews={reviews} /></div>
          <div className="col-md-5"><ReviewForm user={user} onSubmit={onAddReview} /></div>
        </div>
      </div>
    </section>
  );
}
