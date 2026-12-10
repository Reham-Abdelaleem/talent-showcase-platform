import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Talent', end: true },
  { to: '/settings', label: 'Employer settings' },
];

/** Organism: the top bar with the brand and main navigation. */
export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">Sprints Talent Showcase</NavLink>
        <nav aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">{link.label}</NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
