import { useAuth } from '../account/AuthContext.jsx';
import { LangSwitch, useLang } from '../utils/lang.js';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clinic, site } from '../content/clinic.js';
import { openStatus, rangeLabel } from '../utils/hours.js';
import Icon from './Icon.jsx';
import LiveAlerts from './LiveAlerts.jsx';
import ScrollDog from './ScrollDog.jsx';
import HeaderCat from './HeaderCat.jsx';
import SeasonFx from './SeasonFx.jsx';
import PawTrail from './PawTrail.jsx';
import { currentSeason, SEASON_GREETING } from '../utils/season.js';
import { useScrollEffects } from './motion.js';

const NAV = [
  { to: '/services', label: 'Services' },
  { to: '/veterinarians', label: 'Veterinarians' },
  { to: '/pet-care', label: 'Pet care' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/** Monogram emblem + clinic name, set in the display serif. */
export function Logo({ light = false }) {
  const rest = clinic.name.replace(clinic.shortName, '').trim();
  return (
    <Link to="/" className={`brand${light ? ' brand-light' : ''}`} aria-label={`${clinic.name}, home`}>
      <svg className="brand-mark" width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
        <circle cx="21" cy="21" r="19.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <ellipse cx="14.5" cy="15.5" rx="2.6" ry="3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="21" cy="12.5" rx="2.6" ry="3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="27.5" cy="15.5" rx="2.6" ry="3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M21 19.5c-4.2 0-7.6 4.6-7.6 8 0 2.4 1.9 3.6 4 3.2 1.4-.3 2.4-.9 3.6-.9s2.2.6 3.6.9c2.1.4 4-.8 4-3.2 0-3.4-3.4-8-7.6-8z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span className="brand-text">
        <span className="brand-name">{clinic.shortName}</span>
        {rest && <span className="brand-sub">{rest}</span>}
      </span>
    </Link>
  );
}

/** Link to the client login page. */
export function PortalLink({ className = 'btn btn-outline', children = 'Client login' }) {
  return <Link className={className} to="/login">{children}</Link>;
}

/** Header link: "Log in", or "My account" once signed in. */
function AccountLink() {
  const { user, signOut } = useAuth();
  const [, t] = useLang();
  const navigate = useNavigate();
  if (!user) return <Link className="btn btn-ghost login-link" to="/login"><Icon name="user" size={18} />{t('Log in')}</Link>;
  return (
    <>
      <Link className="btn btn-ghost login-link" to="/account"><Icon name="user" size={18} />{t('My account')}</Link>
      <button type="button" className="btn btn-ghost logout-link"
        onClick={async () => { await signOut(); navigate('/'); }}>{t('Log out')}</button>
    </>
  );
}

export function WhatsAppButton() {
  if (!clinic.whatsapp) return null;
  const text = encodeURIComponent(`Hello ${clinic.name}, I'd like to ask about `);
  return (
    <a className="chat-fab" href={`https://wa.me/${clinic.whatsapp}?text=${text}`} target="_blank" rel="noreferrer">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" /></svg>
      <span>Chat on WhatsApp</span>
    </a>
  );
}

export default function Layout() {
  const [, t] = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const season = currentSeason();
  const location = useLocation();
  const status = openStatus();

  // Close the mobile menu and go back to the top on every page change.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useScrollEffects(location.pathname);

  const year = new Date().getFullYear();

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      {(season || clinic.announcement) && <div className={`demo-ribbon${season ? ` season-${season}` : ''}`}>{season ? SEASON_GREETING[season](clinic.name) : clinic.announcement}</div>}

      <header className="header">
        <div className="container header-inner">
          <Logo />
          <button type="button" className="menu-btn" aria-expanded={menuOpen} aria-controls="main-nav"
            onClick={() => setMenuOpen((o) => !o)}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
            <span className="sr-only">Menu</span>
          </button>
          <nav id="main-nav" aria-label="Main" className={`nav${menuOpen ? ' open' : ''}`}>
            <div className="nav-links">
              {NAV.map((n) => <NavLink key={n.to} to={n.to}>{t(n.label)}</NavLink>)}
            </div>
            <div className="nav-actions">
              <LangSwitch />
              {site.accounts && <AccountLink />}
              <Link className="btn btn-primary btn-pill" to="/appointment">
                {t('Book appointment')}
                <span className="btn-badge" aria-hidden="true"><Icon name="calendar" size={16} /></span>
              </Link>
            </div>
          </nav>
        </div>
        <HeaderCat />
      </header>

      <SeasonFx />
      <PawTrail />
      <main id="main"><Outlet /></main>
      <ScrollWalker />

      <footer className="footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>{clinic.address.line1}<br />{clinic.address.line2}</p>
          </div>
          <div>
            <div className="footer-head">Contact</div>
            <p><a href={`tel:${clinic.phoneHref}`}>{clinic.phone}</a><br /><a href={`mailto:${clinic.email}`}>{clinic.email}</a></p>
          </div>
          <div>
            <div className="footer-head">Hours</div>
            <p>
              {clinic.hours.map((h) => (
                <span key={h.label} className="footer-hours">{h.label}: {rangeLabel(h)}</span>
              ))}
            </p>
          </div>
          <nav aria-label="Footer" className="footer-links">
            <div className="footer-head">Explore</div>
            <Link to="/services">Services</Link>
            <Link to="/pet-care">{t('Pet care')}</Link>
            <Link to="/appointment">{t('Book an appointment')}</Link>
            {site.accounts && <Link to="/login">Client login</Link>}
            <Link to="/privacy">Privacy policy</Link>
            {clinic.facebook && <a href={clinic.facebook}>Facebook</a>}
          </nav>
        </div>
        <div className="container footer-base">
          <span>© {year} {clinic.name}</span>
          <span>{site.accounts ? 'Bookings and records powered by VETFLOW by CN' : 'Website by CN'}</span>
        </div>
      </footer>

      <WhatsAppButton />
      <LiveAlerts />
    </>
  );
}

/** The dog walks one page, the cat the next, taking turns as people browse. */
function ScrollWalker() {
  const { pathname } = useLocation();
  const [kind, setKind] = useState('dog');
  useEffect(() => {
    let n = 0;
    try { n = Number(sessionStorage.getItem('walker') || 0) + 1; sessionStorage.setItem('walker', String(n)); } catch { n += 1; }
    setKind(n % 2 ? 'dog' : 'cat');
  }, [pathname]);
  if (pathname.startsWith('/account')) return null;
  return <ScrollDog key={kind} kind={kind} />;
}
