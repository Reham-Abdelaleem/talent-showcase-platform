/** Atom: a skill pill. `hit` highlights skills that match the employer's search. */
export default function Chip({ children, hit = false }) {
  return <span className={hit ? 'chip chip-hit' : 'chip'}>{children}</span>;
}
