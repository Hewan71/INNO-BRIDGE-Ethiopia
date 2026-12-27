import mintLogo from "../../assets/mint-logo.jpg";
function AdminSidebar({ onNavigate }) {
  const sections = [
    { name: "Dashboard", label: "Overview" },
    { name: "Startups", label: "Startups" },
    { name: "Mentors", label: "Mentors" },
    { name: "Investors", label: "Investors" },
    { name: "Applications", label: "Applications" },
    { name: "Connections", label: "Connections" },
    { name: "Mentor Progress", label: "Mentor Progress" },
    { name: "Activity", label: "Recent Activity" },
    { name: "Reports", label: "Reports" },
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <img src={mintLogo} alt="MInT Logo" className="admin-brand-logo" />

        <div className="admin-brand-text">
          <h2>MInT</h2>
          <p>INNO BRIDGE Ethiopia</p>
        </div>
      </div>

      <div className="admin-sidebar-divider" />

      <nav className="admin-sidebar-nav" aria-label="Admin navigation">
        <p className="admin-sidebar-label">MAIN MENU</p>

        <ul>
          {sections.map((section, index) => (
            <li key={section.name}>
              <button
                type="button"
                className={`admin-nav-button ${
                  index === 0 ? "admin-nav-button-overview" : ""
                }`}
                onClick={() => onNavigate(section.name)}
              >
                <span className="admin-nav-indicator" />
                <span>{section.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="admin-sidebar-footer">
        <span className="admin-sidebar-status-dot" />
        <span>Administration Panel</span>
      </div>
    </aside>
  );
}

export default AdminSidebar;
