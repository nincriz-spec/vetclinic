import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { clinic, site } from '../content/clinic.js';
import { openStatus, rangeLabel } from '../utils/hours.js';
import Icon from './Icon.jsx';

const NAV = [
  { to: '/services', label: 'Services' },
  { to: '/veterinarians', label: 'Veterinarians' },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Contact' },
];

export function Logo() {
  return (
    <Link to="/" className="brand" aria-label={`${clinic.name}, home`}>
      <img src="/logo.svg" width="36" height="36" alt="" />
      <span>{clinic.name}</span>
    </Link>
  );
}

export function PortalLink({ className = 'btn btn-outline', children = 'Pet owner login' }) {
  if (!site.portalUrl) return null;
  return <a className={className} href={site.portalUrl}>{children}</a>;
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const status = openStatus();

  // Close the mobile menu and go back to the top on every page change.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const year = new Date().getFullYear();

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      {site.demo && (
        <div className="demo-ribbon">Demo website by VETFLOW · sample clinic, services and prices</div>
      )}
      <div className="topbar">
        <div className="container topbar-inner">
          <span><span className={`dot ${status.open ? 'dot-open' : ''}`} aria-hidden="true" />{status.label}</span>
          <a href={`tel:${clinic.phoneHref}`}>Call or text {clinic.phone}</a>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <Logo />
          <button type="button" className="menu-btn" aria-expanded={menuOpen} aria-controls="main-nav"
            onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
            <span className="sr-only">Menu</span>
          </button>
          <nav id="main-nav" aria-label="Main" className={`nav${menuOpen ? ' open' : ''}`}>
            {NAV.map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
            <div className="nav-actions">
              <PortalLink />
              <Link className="btn btn-primary" to="/appointment">Request appointment</Link>
            </div>
          </nav>
        </div>
      </header>

      <main id="main"><Outlet /></main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-name">{clinic.name}</div>
            <p>{clinic.address.line1}<br />{clinic.address.line2}</p>
          </div>
          <div>
            <div className="footer-head">Contact</div>
            <p><a href={`tel:${clinic.phoneHref}`}>{clinic.phone}</a><br /><a href={`mailto:${clinic.email}`}>{clinic.email}</a></p>
          </div>
          <div>
            <div className="footer-head">Visit</div>
            <p>
              {clinic.hours.map((h) => (
                <span key={h.label} className="footer-hours">{h.label}: {rangeLabel(h)}</span>
              ))}
            </p>
          </div>
          <nav aria-label="Footer" className="footer-links">
            <Link to="/services">Services</Link>
            <Link to="/appointment">Appointments</Link>
            <Link to="/privacy">Privacy policy</Link>
            {clinic.facebook && <a href={clinic.facebook}>Facebook</a>}
          </nav>
        </div>
        <div className="container footer-base">
          <span>© {year} {clinic.name}</span>
          <span>Bookings and records powered by VETFLOW</span>
        </div>
      </footer>
    </>
  );
}
