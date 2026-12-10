/** Atom: a small label. Styling comes from the className passed in (status, match, tag). */
export default function Badge({ children, className = '', ...props }) {
  return <span className={className} {...props}>{children}</span>;
}
