import { useContext } from "react";
import { ChevronRight, UserCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.js";

function Navbar() {
  const { user } = useContext(AuthContext);

  return (
    <header className="app-header">
      <p className="header-context">Library workspace</p>
      <div className="header-actions">
        <Link className="user-menu" to="/profile" aria-label={`View profile for ${user?.name || "user"}`}>
          <span className="user-avatar"><UserCircle size={21} /></span>
          <span className="user-meta">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.role}</span>
          </span>
          <ChevronRight size={15} color="#9294a5" />
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
