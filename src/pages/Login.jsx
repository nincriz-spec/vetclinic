import { useEffect, useRef, useState } from 'react';
import LoginBird from '../components/LoginBird.jsx';
import WelcomeParty from '../components/WelcomeParty.jsx';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../account/AuthContext.jsx';
import { usePageTitle } from '../components/blocks.jsx';
import Icon from '../components/Icon.jsx';
import { clinic, site } from '../content/clinic.js';

const PERKS = [
  { icon: 'heart', text: 'Your pets’ records, medicines and vaccinations' },
  { icon: 'calendar', text: 'Book visits and see when they’re confirmed' },
  { icon: 'clock', text: 'Reminders for appointments and medicines' },
];

/**
 * Client login, sign-up and password reset on the clinic website.
 * Connected to VETFLOW: real accounts. Demo: forms only, nothing is sent.
 */
export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { live, user, signIn, signUp, sendPasswordReset } = useAuth();
  const [mode, setMode] = useState(location.pathname === '/register' ? 'register' : 'login');
  const refCode = new URLSearchParams(location.search).get('ref');
  useEffect(() => {
    if (refCode && /^[A-Za-z0-9]{6}$/.test(refCode)) { try { localStorage.setItem('cn-ref', refCode.toUpperCase()); } catch { /* ignore */ } }
  }, [refCode]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirm: '', consent: false });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const [bird, setBird] = useState({ mood: 'idle', y: 40, x: 0 });
  // True while the parrot's goodbye plays after a successful login, so the page doesn't jump away early.
  const [leaving, setLeaving] = useState(false);
  // 'in' when the new account is signed in straight away, 'email' when it needs the email link first.
  const [welcome, setWelcome] = useState('');
  const cardRef = useRef(null);
  // The parrot flies to whichever field has focus, and covers its eyes for passwords.
  function onFocusIn(e) {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.type === 'checkbox' || !cardRef.current) return;
    const y = el.getBoundingClientRect().top - cardRef.current.getBoundingClientRect().top + el.offsetHeight / 2;
    setBird({ mood: el.type === 'password' ? 'shy' : 'peek', y, x: 0 });
  }
  // Where the parrot lands when it falls: lying on the right end of the Log in button.
  function onButton() {
    const card = cardRef.current;
    const btn = card?.querySelector('.login-form button[type="submit"], .login-form .btn-primary');
    if (!card || !btn) return { y: 40, x: 0 };
    const c = card.getBoundingClientRect(), r = btn.getBoundingClientRect();
    return { y: r.top - c.top - 6, x: -Math.min(90, r.width / 4) };
  }
  function onFocusOut(e) {
    if (cardRef.current && !cardRef.current.contains(e.relatedTarget)) setBird((b) => (b.mood === 'ko' || b.mood === 'happy' ? b : { ...b, mood: 'idle' }));
  }
  usePageTitle(mode === 'login' ? 'Client login' : mode === 'register' ? 'Create an account' : 'Reset your password');

  if (live && user && !leaving) return <Navigate to={location.state?.from ?? '/account'} replace />;

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    setErrors({ ...errors, [k]: undefined, form: undefined });
  };
  const switchTo = (m) => {
    setMode(m); setErrors({}); setDone('');
    if (m !== 'forgot') navigate(m === 'register' ? '/register' : '/login', { replace: true });
  };

  async function submit(ev) {
    ev.preventDefault();
    const email = form.email.trim();
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter your email address.';
    if (mode === 'register') {
      if (form.name.trim().length < 2) e.name = 'Enter your full name.';
      if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a mobile number we can reach you on.';
      if (form.password.length < 8) e.password = 'Use at least 8 characters.';
      if (form.password !== form.confirm) e.confirm = 'The two passwords do not match.';
      if (!form.consent) e.consent = 'Please agree so we can keep your pets’ records.';
    }
    if (mode === 'login' && !form.password) e.password = 'Enter your password.';
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(`lg-${Object.keys(e)[0]}`)?.focus(); return; }

    if (!live) { setDone(mode); return; }

    setBusy(true);
    if (mode === 'forgot') {
      const { error } = await sendPasswordReset(email);
      setBusy(false);
      if (error) setErrors({ form: error.message }); else setDone('forgot');
      return;
    }
    if (mode === 'login') {
      setBird((b) => ({ ...b, mood: 'busy' }));
      setLeaving(true);
      const { error } = await signIn(email, form.password);
      if (error) setLeaving(false);
      setBusy(false);
      setBird((b) => (error ? { mood: 'ko', ...onButton() } : { ...b, mood: 'happy' }));
      if (error) setErrors({ form: error.message === 'Invalid login credentials' ? 'That email and password don’t match an account.' : error.message });
      else setTimeout(() => navigate(location.state?.from ?? '/account', { replace: true }), 1700);
      return;
    }
    const { data, error } = await signUp(email, form.password, { full_name: form.name.trim(), phone: form.phone.trim(), consent_clinic: site.clinicSlug });
    setBusy(false);
    if (error) { setErrors({ form: error.message }); return; }
    setBird((b) => ({ ...b, mood: 'happy' }));
    if (data.session) { setLeaving(true); setWelcome('in'); }
    else { setDone('register'); setWelcome('email'); }
  }

  function closeWelcome() {
    const signedIn = welcome === 'in';
    setWelcome('');
    if (signedIn) navigate('/account', { replace: true });
  }

  const field = (k) => ({ id: `lg-${k}`, 'aria-invalid': errors[k] ? 'true' : undefined, 'aria-describedby': errors[k] ? `lg-${k}-err` : undefined });
  const err = (k) => errors[k] && <span className="field-err" id={`lg-${k}-err`}>{errors[k]}</span>;

  const doneText = {
    register: live
      ? <>We sent a confirmation link to <strong>{form.email.trim()}</strong>. Open it to activate your account and you’ll be brought back here.</>
      : 'This is a demo website, so nothing was sent.',
    login: 'This is a demo website, so nothing was sent.',
    forgot: live ? <>If <strong>{form.email.trim()}</strong> has an account, a reset link is on its way.</> : 'This is a demo website, so nothing was sent.',
  };

  return (
    <section className="section login-section">
      {welcome && (
        <WelcomeParty name={form.name.trim().split(' ')[0] || 'friend'} clinicName={clinic.name} onClose={closeWelcome}
          actions={welcome === 'in' && <button type="button" className="op-btn" onClick={closeWelcome}>Go to my account</button>}>
          <p>Your account with {clinic.name} is ready.</p>
          {welcome === 'email'
            ? <p>One last step: open the link we sent to <strong>{form.email.trim()}</strong> to activate it, then log in.</p>
            : <p>You can now add your pets, see their records and book visits.</p>}
        </WelcomeParty>
      )}
      <div className="container login-grid">
        <aside className="login-aside">
          <span className="pill-eyebrow"><Icon name="paw" size={14} />Client account</span>
          <h1>Your pet’s care, <span className="swash">in one place.</span></h1>
          <p className="lead">Clients of {clinic.name} can see their pets’ records and book visits from any phone.</p>
          <ul className="perks">
            {PERKS.map((p) => <li key={p.text}><span><Icon name={p.icon} size={18} /></span>{p.text}</li>)}
          </ul>
        </aside>

        <div className="form-card login-card" ref={cardRef} onFocus={onFocusIn} onBlur={onFocusOut}>
          <LoginBird mood={bird.mood} y={bird.y} x={bird.x} />
          {mode !== 'forgot' && (
            <div className="seg" role="tablist" aria-label="Account">
              <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => switchTo('login')}>Log in</button>
              <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => switchTo('register')}>Create account</button>
            </div>
          )}

          {done ? (
            <div className="done" role="status">
              <span className="done-icon"><Icon name="check" size={28} /></span>
              <h2>{done === 'register' ? 'Check your email' : done === 'forgot' ? 'Check your email' : 'Signed in'}</h2>
              <p className={live ? '' : 'demo-note'}>{doneText[done]}</p>
              <button type="button" className="btn btn-outline btn-pill" onClick={() => switchTo('login')}>Back to log in</button>
            </div>
          ) : (
            <form className="login-form" onSubmit={submit} noValidate>
              <h2>{mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset your password'}</h2>
              {mode === 'register' && (
                <>
                  <label className="field"><span>Full name</span><input {...field('name')} autoComplete="name" value={form.name} onChange={set('name')} />{err('name')}</label>
                  <label className="field"><span>Mobile number</span><input {...field('phone')} type="tel" autoComplete="tel" placeholder="0917 000 0000" value={form.phone} onChange={set('phone')} />{err('phone')}</label>
                </>
              )}
              <label className="field"><span>Email</span><input {...field('email')} type="email" autoComplete="email" value={form.email} onChange={set('email')} />{err('email')}</label>
              {mode !== 'forgot' && (
                <label className="field"><span>Password</span><input {...field('password')} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} />{err('password')}</label>
              )}
              {mode === 'register' && (
                <>
                  <label className="field"><span>Confirm password</span><input {...field('confirm')} type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />{err('confirm')}</label>
                  <label className="check">
                    <input {...field('consent')} type="checkbox" checked={form.consent} onChange={set('consent')} />
                    <span>I agree that {clinic.name} may keep my details and my pets’ records to care for my pets, as described in the <Link to="/privacy">privacy policy</Link>.</span>
                  </label>
                  {err('consent')}
                </>
              )}
              {mode === 'login' && <button type="button" className="link-btn small forgot" onClick={() => switchTo('forgot')}>Forgot your password?</button>}
              {errors.form && <p className="field-err" role="alert">{errors.form}</p>}
              <button className="btn btn-primary btn-pill btn-lg" disabled={busy}>
                {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'register' ? 'Create account' : 'Send reset link'}
              </button>
              {mode === 'forgot' && <button type="button" className="link-btn small center" onClick={() => switchTo('login')}>Back to log in</button>}
            </form>
          )}
          {!live && <p className="muted small center">Demo website · forms don’t send anything</p>}
        </div>
      </div>
    </section>
  );
}
