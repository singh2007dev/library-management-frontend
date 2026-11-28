import Logo from "./Logo";
import { BookOpen, Users, Repeat, } from "lucide-react";

function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <div className="auth-side">
        <Logo />
        <div className="auth-side-content">
          <p className="page-eyebrow">BookSphere workspace</p>
          <h1 className="auth-title">Manage your library,<br />with clarity.</h1>
          <p className="auth-description">
            Organize books, members, and issue records from one modern dashboard.
          </p>
          <div className="auth-feature-list">
            <div className="auth-feature"><span className="auth-feature-icon"><BookOpen size={15} /></span>Manage books</div>
            <div className="auth-feature"><span className="auth-feature-icon"><Users size={15} /></span>Manage members</div>
            <div className="auth-feature"><span className="auth-feature-icon"><Repeat size={15} /></span>Track issue and return</div>
          </div>
        </div>
        <p className="auth-copyright">© 2026 BookSphere</p>
      </div>
      <div className="auth-main">
        <div className="auth-mobile-brand"><Logo tone="dark" /></div>
        {children}
      </div>
    </div>
  );
}

export default AuthLayout;
