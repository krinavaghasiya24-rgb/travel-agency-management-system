import { Link, NavLink, Outlet } from "react-router-dom";
import { WHATSAPP_NUMBER } from "./ui";

function cls({ isActive }: { isActive: boolean }): string {
  return isActive ? "active" : "";
}

export default function Layout() {
  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link to="/" className="logo">Travel<span>Ease</span></Link>
          <div className="links">
            <NavLink to="/" end className={cls}>Home</NavLink>
            <NavLink to="/packages" className={cls}>Packages</NavLink>
            <NavLink to="/about" className={cls}>About</NavLink>
            <NavLink to="/contact" className={cls}>Contact</NavLink>
            <NavLink to="/faq" className={cls}>FAQ</NavLink>
          </div>
          <Link to="/admin" className="staff-link">Staff panel</Link>
        </div>
      </nav>
      <Outlet />
      <footer className="footer">
        © TravelEase · Holidays planned by people who love travel
      </footer>
      <a className="wa-float" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
        💬 Chat on WhatsApp
      </a>
    </>
  );
}