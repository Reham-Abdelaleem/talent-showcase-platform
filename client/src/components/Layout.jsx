import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand">Sprints Talent Showcase</NavLink>
          <nav aria-label="Main">
            <NavLink to="/" end className="nav-link">Talent</NavLink>
            <NavLink to="/settings" className="nav-link">Employer settings</NavLink>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
