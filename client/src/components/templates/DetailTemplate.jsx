import { Link } from 'react-router-dom';

/** Template: a single-column detail screen with a back link. */
export default function DetailTemplate({ children }) {
  return (
    <div className="detail">
      <p><Link to="/">← Back to talent search</Link></p>
      {children}
    </div>
  );
}
