import SiteHeader from '../organisms/SiteHeader.jsx';

/** Template: the page frame shared by every screen (header plus a centred content area). */
export default function AppTemplate({ children }) {
  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="container">{children}</main>
    </div>
  );
}
