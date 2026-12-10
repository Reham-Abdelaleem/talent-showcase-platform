/** Molecule: one label and value pair. Place inside a <dl className="stats">. */
export default function Stat({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
