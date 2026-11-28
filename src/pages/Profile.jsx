import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.js";
import { UserCircle, Mail, Shield, LogOut } from "lucide-react";
import Button from "../components/Button";

function Profile() {

  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="profile-page">
      <header className="page-heading">
        <div>
          <p className="page-eyebrow">Account</p>
          <h1 className="page-title">My Profile</h1>
          <p className="page-description">Your BookSphere account information.</p>
        </div>
      </header>

      <section className="surface-card profile-card">
        <div className="profile-banner" />
        <div className="profile-content">
          <div className="profile-intro">
            <span className="profile-avatar"><UserCircle size={38} /></span>
            <div className="profile-heading">
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-email">{user?.email}</p>
            </div>
          </div>
          <div className="profile-details">
            <div className="profile-detail">
              <span className="profile-detail-icon"><Mail size={18} /></span>
              <div><p className="profile-detail-label">Email address</p><p className="profile-detail-value">{user?.email}</p></div>
            </div>
            <div className="profile-detail">
              <span className="profile-detail-icon"><Shield size={18} /></span>
              <div><p className="profile-detail-label">Account role</p><p className="profile-detail-value"><span className="role-badge">{user?.role}</span></p></div>
            </div>
          </div>
          <div className="profile-actions">
            <Button onClick={handleLogout} className="button--danger"><LogOut size={15} />Log out</Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Profile;
