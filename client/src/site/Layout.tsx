import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { WHATSAPP_NUMBER } from "./ui";
import { LogoLink, LogoMark } from "./Logo";
import { useAuth } from "../auth";

function cls({ isActive }: { isActive: boolean }): string {
  return isActive ? "active" : "";
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isStaff = user !== null && user.role !== "customer";

  function signOut() {
    logout();
    navigate("/");
  }

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <LogoLink />
          <div className="links">
            <NavLink to="/" end className={cls}>Home</NavLink>
            <NavLink to="/packages" className={cls}>Packages</NavLink>
            <NavLink to="/destinations" className={cls}>Destinations</NavLink>
            <NavLink to="/about" className={cls}>About</NavLink>
            <NavLink to="/contact" className={cls}>Contact</NavLink>
            <NavLink to="/faq" className={cls}>FAQ</NavLink>
            {user && user.role === "customer" && (
              <NavLink to="/my-bookings" className={cls}>My bookings</NavLink>
            )}
          </div>
          {isStaff && <Link to="/admin" className="staff-link">Staff panel</Link>}
          {user ? (
            <div className="row" style={{ margin: 0 }}>
              <span className="muted">Hi, {user.name}</span>
              <button className="btn" onClick={signOut}>Log out</button>
            </div>
          ) : (
            <div className="row" style={{ margin: 0 }}>
              <Link to="/login" className="btn">Log in</Link>
              <Link to="/signup" className="btn accent">Sign up</Link>
            </div>
          )}
        </div>
      </nav>
      <Outlet />
      <footer className="footer">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <LogoMark size={34} />
        </div>
        © TravelEase · Holidays planned by people who love travel
      </footer>
      <a className="wa-float" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
        💬 Chat on WhatsApp
      </a>
    </>
  );
}

// END