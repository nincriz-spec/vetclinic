import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { clinic as content, site } from '../content/clinic.js';
import { joinQueue, queueTicket } from '../utils/vetflow.js';

const KEY = 'cn-queue-ticket';
const REASONS = ['Check-up', 'Vaccination', 'Sick or injured', 'Grooming', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);

function readTicket() {
  try { const t = JSON.parse(localStorage.getItem(KEY) || 'null'); return t && t.day === today() ? t : null; } catch { return null; }
}

function buzz() {
  try { navigator.vibrate?.([300, 150, 300, 150, 500]); } catch { /* ignore */ }
  try {
    const C = window.AudioContext || window.webkitAudioContext; const a = new C(); const now = a.currentTime;
    [[660, 0], [880, 0.2], [1100, 0.4]].forEach(([f, at]) => {
      const o = a.createOscillator(); const g = a.createGain(); o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + at); g.gain.exponentialRampToValueAtTime(0.3, now + at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.45);
      o.connect(g).connect(a.destination); o.start(now + at); o.stop(now + at + 0.5);
    });
  } catch { /* ignore */ }
}

/** /q: the page the door QR opens. Get a queue number, or go and register. */
export default function DoorQueue() {
  const [ticket, setTicket] = useState(readTicket);
  const [mode, setMode] = useState('choose');
  const [form, setForm] = useState({ ownerName: '', petName: '', phone: '', reason: REASONS[0] });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!site.clinicSlug || site.formMode !== 'vetflow') {
    return <section className="section door-q"><div className="container door-card"><h1>Walk-in queue</h1><p>Please see the front desk to get your number.</p></div></section>;
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.ownerName.trim()) { setError('Enter your name.'); return; }
    setBusy(true); setError('');
    try {
      const t = await joinQueue(form);
      const saved = { token: t.token, number: t.number, day: today(), pet: form.petName.trim() };
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* ignore */ }
      setTicket(saved);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  if (ticket) return <Ticket saved={ticket} onDone={() => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setTicket(null); setMode('choose'); }} />;

  return (
    <section className="section door-q">
      <div className="container door-card">
        <p className="door-clinic">{content.name}</p>
        {mode === 'choose' ? (
          <>
            <h1>Welcome! 🐾</h1>
            <p className="muted">What would you like to do?</p>
            <div className="door-choices">
              <button type="button" className="door-choice" onClick={() => setMode('join')}>
                <span className="door-emoji" aria-hidden="true">🎫</span>
                <strong>I’m here: get a queue number</strong>
                <span>Wait comfortably. We’ll buzz your phone when it’s almost your turn.</span>
              </button>
              <Link className="door-choice" to={site.accounts ? '/register' : '/appointment'}>
                <span className="door-emoji" aria-hidden="true">📝</span>
                <strong>Register or book a visit</strong>
                <span>Create your free account to see your pet’s records and book online.</span>
              </Link>
            </div>
          </>
        ) : (
          <form className="door-form" onSubmit={submit}>
            <h1>Get your queue number</h1>
            <label className="field"><span>Your name</span><input required value={form.ownerName} onChange={set('ownerName')} autoComplete="name" /></label>
            <label className="field"><span>Your pet’s name <em>(optional)</em></span><input value={form.petName} onChange={set('petName')} /></label>
            <label className="field"><span>Mobile number <em>(optional)</em></span><input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
            <label className="field"><span>Reason for visit</span>
              <select value={form.reason} onChange={set('reason')}>{REASONS.map((r) => <option key={r}>{r}</option>)}</select>
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary btn-pill btn-lg" disabled={busy}>{busy ? 'Getting your number…' : 'Get my number'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setMode('choose')}>Back</button>
          </form>
        )}
      </div>
    </section>
  );
}

function Ticket({ saved, onDone }) {
  const [t, setT] = useState(null);
  const [error, setError] = useState('');
  const last = useRef(null);

  const load = useCallback(async () => {
    try {
      const r = await queueTicket(saved.token);
      if (!r) { setError('This number isn’t in today’s queue any more.'); return; }
      const prev = last.current;
      if (prev && ((r.status === 'serving' && prev.status !== 'serving') || (r.status === 'waiting' && r.ahead <= 1 && prev.ahead > 1))) buzz();
      last.current = r;
      setT(r);
    } catch (err) { setError(err.message); }
  }, [saved.token]);

  useEffect(() => { load(); const i = setInterval(load, 10000); return () => clearInterval(i); }, [load]);

  const vet = t?.vet_name ? (/^dr\.?\s/i.test(t.vet_name) ? t.vet_name : `Dr. ${t.vet_name}`) : 'the consultation room';
  return (
    <section className="section door-q">
      <div className={`container door-card ticket ${t?.status ?? ''}`}>
        <p className="door-clinic">{t?.clinic_name ?? content.name}</p>
        <p className="ticket-label">Your number</p>
        <p className="ticket-num">#{saved.number}</p>
        {saved.pet && <p className="ticket-pet">for {saved.pet}</p>}
        {error ? <p className="form-error">{error}</p> : !t ? <p className="muted">Checking the queue…</p> : t.status === 'serving' ? (
          <div className="ticket-now" role="status"><strong>It’s your turn! 🎉</strong><span>Please go to {vet}.</span></div>
        ) : t.status === 'waiting' ? (
          <div className="ticket-wait" role="status">
            <strong>{t.ahead === 0 ? 'You’re next!' : `${t.ahead} pet${t.ahead === 1 ? '' : 's'} ahead of you`}</strong>
            {t.ahead > 0 && <span>About {t.ahead * 10}–{t.ahead * 15} minutes</span>}
          </div>
        ) : (
          <div className="ticket-wait"><strong>Thanks for visiting! 🐾</strong></div>
        )}
        {t?.status === 'waiting' && !t.arrived && <p className="ticket-note">Please show this screen at the counter within 15 minutes.</p>}
        <p className="muted small">Keep this page open. We’ll buzz your phone when it’s almost your turn.</p>
        {t && ['done', 'left'].includes(t.status) && <button type="button" className="btn btn-ghost" onClick={onDone}>Close</button>}
      </div>
    </section>
  );
}
