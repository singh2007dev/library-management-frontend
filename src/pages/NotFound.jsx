import { useContext } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.js";
import Logo from "../components/Logo";

function NotFound() {
  const { user } = useContext(AuthContext);
  const destination = user ? "/" : "/login";
  const actionLabel = user ? "Return to dashboard" : "Go to login";

  return (
    <main className="not-found-page">
      <div className="not-found-brand"><Logo tone="dark" /></div>
      <section className="not-found-card" aria-labelledby="not-found-title">
        <span className="not-found-icon" aria-hidden="true"><BookOpen size={24} /></span>
        <p className="page-eyebrow">Page not found</p>
        <p className="not-found-code" aria-hidden="true">404</p>
        <h1 id="not-found-title">We couldn’t find that page</h1>
        <p>The address may be incorrect, or the page may have moved.</p>
        <Link className="button not-found-action" to={destination}><ArrowLeft size={16} />{actionLabel}</Link>
      </section>
    </main>
  );
}

export default NotFound;
