/** Template: a two-column layout with a filter sidebar and a main column. Stacks on phones. */
export default function SidebarTemplate({ sidebar, children }) {
  return (
    <div className="dashboard">
      <aside>{sidebar}</aside>
      <div className="dashboard-main">{children}</div>
    </div>
  );
}
