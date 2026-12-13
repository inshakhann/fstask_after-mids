// Props: value (1-5). Pure display component, no state.
export default function Stars({ value }) {
  return <span className="stars" aria-label={`${value} out of 5 stars`}>{'★'.repeat(value)}{'☆'.repeat(5 - value)}</span>;
}
