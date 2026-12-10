/** Atom: an error panel announced to screen readers via role="alert". */
export default function Alert({ title, children }) {
  return (
    <div className="card error-box" role="alert">
      <strong>{title}</strong>
      {children && <div>{children}</div>}
    </div>
  );
}
