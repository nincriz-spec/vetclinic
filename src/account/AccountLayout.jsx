import { useCallback, useEffect, useState } from 'react';
import { LangSwitch, useLang } from '../utils/lang.js';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import HamsterLoader from '../components/HamsterLoader.jsx';
import ScrollBunny from '../components/ScrollBunny.jsx';
import { PullToRefresh } from '../components/Delights.jsx';
import ConfirmedWatcher from './ConfirmedWatcher.jsx';
import TapPaws from '../components/TapPaws.jsx';
import { clinic as content, site } from '../content/clinic.js';
import { supabase } from '../lib/supabase.js';
import { useAuth } from './AuthContext.jsx';

export function Spinner({ label = 'Loading…' }) {
  return <HamsterLoader label={label} />;
}

/**
 * The signed-in client area of the website: /account/…
 * Finds this clinic in VETFLOW, makes sure the person is its client
 * (joining automatically if they agreed when registering here), then
 * shows the account pages.
 */
export default function AccountLayout() {
  const [, t] = useLang();
  const location = useLocation();
  const { live, user, profile, loading, signOut } = useAuth();
  const [clinic, setClinic] = useState(undefined);
  const [customerId, setCustomerId] = useState(undefined);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!live) return;
    supabase.rpc('public_clinic', { p_slug: site.clinicSlug }).then(({ data }) => setClinic(data?.[0] ?? null));
  }, [live]);

  const findCustomer = useCallback(async () => {
    if (!user || !clinic) return;
    const { data } = await supabase.from('customers').select('id').eq('clinic_id', clinic.id).eq('user_id', user.id).maybeSingle();
    if (data) { setCustomerId(data.id); return; }
    if (user.user_metadata?.consent_clinic === site.clinicSlug) {
      const { data: joined } = await supabase.rpc('join_clinic', { p_slug: site.clinicSlug });
      if (joined) {
        let ref = null;
        try { ref = localStorage.getItem('cn-ref'); } catch { /* ignore */ }
        if (ref) {
          await supabase.rpc('claim_referral', { p_slug: site.clinicSlug, p_code: ref });
          try { localStorage.removeItem('cn-ref'); } catch { /* ignore */ }
        }
        setCustomerId(joined); return;
      }
    }
    setCustomerId(null);
  }, [user, clinic]);
  useEffect(() => { findCustomer(); }, [findCustomer]);

  if (!live) return <Navigate to="/login" replace />;
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (clinic === undefined || (clinic && customerId === undefined)) return <Spinner />;
  if (clinic === null) {
    return (
      <div className="container op-wrap">
        <div className="op-card">
          <h1 className="op-title">Your account isn’t available right now</h1>
          <p>We can’t open {content.name}’s online records at the moment. Please try again later or call us on {content.phone}.</p>
          {import.meta.env.DEV && (
            <p className="demo-note">For the website owner: no active clinic in VETFLOW has the slug “{site.clinicSlug || '(empty)'}”. Check VITE_CLINIC_SLUG in .env.local against Super Admin → Clinics, then restart npm run dev.</p>
          )}
          <button type="button" className="btn btn-outline btn-pill" onClick={signOut}>Log out</button>
        </div>
      </div>
    );
  }

  async function join(e) {
    e.preventDefault();
    if (!consent) { setError('Please tick the box so we can keep your pets’ records.'); return; }
    setBusy(true); setError('');
    const { data, error: err } = await supabase.rpc('join_clinic', { p_slug: site.clinicSlug });
    setBusy(false);
    if (err) setError(err.message); else setCustomerId(data);
  }

  const tab = ({ isActive }) => `op-tab${isActive ? ' active' : ''}`;
  const bottom = ({ isActive }) => `op-bottom-item${isActive ? ' active' : ''}`;

  return (
    <div className="op">
      <div className="op-bar no-print">
        <div className="container op-bar-inner">
          <div className="op-hello">
            <span className="op-avatar" aria-hidden="true">{(profile?.full_name || user.email).slice(0, 1).toUpperCase()}</span>
            <div><strong>{profile?.full_name || user.email}</strong><small>Your {content.shortName} account</small></div>
          </div>
          <LangSwitch className="lang-on-bar" />
        </div>
        {customerId && (
          <nav className="container op-tabs" aria-label="Your account">
            <NavLink end to="/account" className={tab}><Icon name="home" size={18} />{t('Home')}</NavLink>
            <NavLink to="/account/pets" className={tab}><Icon name="paw" size={18} />{t('My pets')}</NavLink>
            <NavLink to="/account/book" className={tab}><Icon name="calendar" size={18} />{t('Book')}</NavLink>
            <NavLink to="/account/appointments" className={tab}><Icon name="clock" size={18} />{t('Visits')}</NavLink>
            <NavLink to="/account/invoices" className={tab}><Icon name="receipt" size={18} />{t('Invoices')}</NavLink>
          </nav>
        )}
      </div>

      <div className="container op-main">
        {customerId && <ConfirmedWatcher customerId={customerId} />}
        {customerId && <TapPaws />}
        {customerId && <ScrollBunny />}
        {customerId && <PullToRefresh />}
        {customerId ? <Outlet context={{ clinic, customerId }} /> : (
          <form className="op-card op-join" onSubmit={join}>
            <h1 className="op-title">Welcome to {content.name}</h1>
            <p>Connect your account to {content.name} to add your pets, see their records and book visits.</p>
            <label className="check">
              <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(''); }} />
              <span>I agree that {content.name} may keep my name, email, mobile number and my pets’ records to care for my pets.</span>
            </label>
            {error && <p className="field-err" role="alert">{error}</p>}
            <button className="btn btn-primary btn-pill btn-lg" disabled={busy}>{busy ? 'Connecting…' : 'Continue'}</button>
          </form>
        )}
      </div>

      {customerId && (
        <nav className="op-bottom-nav no-print" aria-label="Your account">
          <NavLink end to="/account" className={bottom}><Icon name="home" size={22} /><span>{t('Home')}</span></NavLink>
          <NavLink to="/account/pets" className={bottom}><Icon name="paw" size={22} /><span>{t('My pets')}</span></NavLink>
          <NavLink to="/account/book" className={({ isActive }) => `op-bottom-book${isActive ? ' active' : ''}`}><span className="op-bottom-plus"><Icon name="plus" size={24} /></span><span>{t('Book')}</span></NavLink>
          <NavLink to="/account/appointments" className={bottom}><Icon name="clock" size={22} /><span>{t('Visits')}</span></NavLink>
          <NavLink to="/account/invoices" className={bottom}><Icon name="receipt" size={22} /><span>{t('Invoices')}</span></NavLink>
        </nav>
      )}
    </div>
  );
}
