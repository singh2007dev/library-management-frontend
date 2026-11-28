import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowRightLeft,
  UserCircle,
  X,
} from "lucide-react";

import Logo from "./Logo";

function Sidebar({ mobile = false, open = false, onClose, sidebarRef }) {
  const linkClass = ({ isActive }) =>
    `sidebar-link${isActive ? " is-active" : ""}`;

  return (
    <>
      {mobile && open && (
        <div className="mobile-overlay" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        id={mobile ? "mobile-navigation" : undefined}
        ref={mobile ? sidebarRef : undefined}
        className={`sidebar${mobile ? ` sidebar--mobile${open ? " is-open" : ""}` : ""}`}
        role={mobile && open ? "dialog" : undefined}
        aria-modal={mobile && open ? true : undefined}
        aria-label="Main navigation"
        aria-hidden={mobile ? !open : undefined}
        inert={mobile ? !open : undefined}
      >
        <div>
          <Logo />
          {mobile && (
            <button type="button" onClick={onClose} className="sidebar-close" aria-label="Close navigation menu">
              <X size={20} />
            </button>
          )}
          <div className="sidebar-rule" />
        </div>
        <p className="sidebar-section-label">Workspace</p>
        <nav className="sidebar-nav">
          <NavLink
            to="/"
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <span className="sidebar-icon"><LayoutDashboard size={18} /></span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/books"
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <span className="sidebar-icon"><BookOpen size={18} /></span>
            <span>Books</span>
          </NavLink>

          <NavLink
            to="/members"
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <span className="sidebar-icon"><Users size={18} /></span>
            <span>Members</span>
          </NavLink>

          <NavLink
            to="/issue-books"
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <span className="sidebar-icon"><ArrowRightLeft size={18} /></span>
            <span>Issue Books</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={linkClass}
            onClick={mobile ? onClose : undefined}
          >
            <span className="sidebar-icon"><UserCircle size={18} /></span>
            <span>Profile</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom"><strong>BookSphere</strong>Library management</div>
      </aside>
    </>
  );
}

export default Sidebar;
