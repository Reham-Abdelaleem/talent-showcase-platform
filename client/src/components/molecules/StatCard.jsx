/** Molecule: one summary figure with a label. Synthetic-aware text is passed in by the caller. */
export default function StatCard({ label, value, hint }) {
  return (
    <div className="card stat-card">
      <span className="stat-card-label">{label}</span>
      <strong className="stat-card-value">{value ?? '—'}</strong>
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}
