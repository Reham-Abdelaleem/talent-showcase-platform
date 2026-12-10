import Alert from '../atoms/Alert.jsx';
import Pagination from '../molecules/Pagination.jsx';
import LearnerCard from './LearnerCard.jsx';

/**
 * Organism: the results area. Handles every state of the search request:
 * loading, error, empty, and the list of cards with pagination.
 */
export default function LearnerResults({ state, onPageChange }) {
  const { status, data, error } = state;

  return (
    <section aria-live="polite" aria-label="Results">
      <div className="results-head">
        <h1>Graduate talent</h1>
        {data && <p className="muted">{data.total} matching graduates</p>}
      </div>

      {status === 'loading' && <p className="muted">Loading candidates…</p>}

      {status === 'error' && <Alert title="Could not load candidates.">{error.message}</Alert>}

      {data && data.items.length === 0 && (
        <div className="card empty">
          <p>No graduates match these filters. Try fewer skills or switch to “Has any skill”.</p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="card-grid">
            {data.items.map((learner) => (
              <LearnerCard key={learner.learner_id} learner={learner} />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={onPageChange} />
        </>
      )}
    </section>
  );
}
