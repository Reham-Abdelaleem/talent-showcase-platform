/** Molecule: a label, its control (passed as children) and an optional error message. */
export default function FormField({ label, error, className = 'field', children }) {
  return (
    <label className={className}>
      <span>{label}</span>
      {children}
      {error && <small className="error">{error}</small>}
    </label>
  );
}
