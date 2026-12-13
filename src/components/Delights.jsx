import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PetAvatar from './PetAvatar.jsx';

const COLORS = ['#E5533D', '#F2C14E', '#7FB685', '#8FB8DE', '#E59A52'];
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function manilaToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
}
function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/* ------------------------------------------------------------------ */
/* 1. Birthday surprise                                                */
/* ------------------------------------------------------------------ */

/** Pets whose birthday is today (Manila time), with the age they turn. */
export function birthdayPets(pets) {
  const today = manilaToday();
  return (pets ?? []).filter((p) => p.birth_date && p.birth_date.slice(5, 10) === today.slice(5, 10) && p.birth_date.slice(0, 4) < today.slice(0, 4))
    .map((p) => ({ ...p, turns: Number(today.slice(0, 4)) - Number(p.birth_date.slice(0, 4)) }));
}

export function BirthdayBanner({ pets }) {
  const list = birthdayPets(pets);
  const bits = useMemo(() => Array.from({ length: 26 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 2.4, color: COLORS[i % COLORS.length], dur: 2 + Math.random() * 1.4,
  })), []);
  if (list.length === 0) return null;
  const pet = list[0];
  return (
    <section className="bday" aria-label={`${pet.name}'s birthday`}>
      {!reduced() && <div className="bday-confetti" aria-hidden="true">{bits.map((b, i) => <i key={i} style={{ left: `${b.left}%`, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }} />)}</div>}
      <div className="bday-pet">
        <PetAvatar pet={pet} size={84} />
        <span className="bday-hat" aria-hidden="true" />
      </div>
      <div className="bday-text">
        <strong>Happy {ordinal(pet.turns)} birthday, {pet.name}! 🎂</strong>
        <span>{list.length > 1 ? `And happy birthday to ${list.slice(1).map((p) => p.name).join(' and ')} too!` : `Treat ${pet.sex === 'male' ? 'him' : pet.sex === 'female' ? 'her' : 'them'} to a birthday check-up.`}</span>
        <Link className="op-btn op-btn-sm" to={`/account/book?pet=${pet.id}`}>Book a check-up</Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Vaccine passport stamps                                          */
/* ------------------------------------------------------------------ */

const STAMP_SEEN = 'cn-seen-stamps';
function seenStamps() { try { return new Set(JSON.parse(localStorage.getItem(STAMP_SEEN) || '[]')); } catch { return new Set(); } }

/** Each vaccine as a passport stamp; a stamp you haven't seen yet thumps in once. */
export function VaccineStamps({ vaccines, petId, kindLabel }) {
  const [fresh] = useState(() => {
    const seen = seenStamps();
    const ids = new Set(vaccines.filter((v) => !seen.has(v.id)).map((v) => v.id));
    try { localStorage.setItem(STAMP_SEEN, JSON.stringify([...seen, ...ids].slice(-300))); } catch { /* ignore */ }
    return seen.size === 0 ? new Set() : ids; // first visit: no thumps, just show them
  });
  const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return (
    <ul className="stamps">
      {vaccines.map((v, i) => (
        <li key={v.id}>
          <Link to={`/account/pets/${petId}/vaccines/${v.id}`} className={`stamp kind-${v.kind}${fresh.has(v.id) ? ' fresh' : ''}`}
            style={{ '--tilt': `${((i * 37) % 13) - 6}deg` }} title="Open the vaccination certificate">
            <span className="stamp-name">{v.vaccine}</span>
            <span className="stamp-date">✓ {month(v.given_on)}</span>
          </Link>
          <small>{kindLabel?.[v.kind] ?? v.kind}{v.next_due ? ` · next ${month(v.next_due)}` : ''}</small>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* 3. "All done" food bowl                                             */
/* ------------------------------------------------------------------ */

export function FoodBowl() {
  return (
    <div className="bowl-done" role="status">
      <div className="bowl" aria-hidden="true">
        <div className="bowl-kibble">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${(i % 5) * 18 + (i > 4 ? 9 : 0)}px`, bottom: i > 4 ? '9px' : 0, animationDelay: `${i * 0.12}s` }} />)}</div>
        <div className="bowl-dish" />
      </div>
      <strong>All of today’s medicines given 🎉</strong>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Sleeping pet for empty pages                                     */
/* ------------------------------------------------------------------ */

export function SleepingPet({ title, children, action, species = 'cat' }) {
  return (
    <div className="sleepy">
      <div className="sleepy-art" aria-hidden="true">
        {species === 'dog' ? (
          <svg viewBox="0 0 130 70" className="sleepy-body"><ellipse cx="60" cy="50" rx="44" ry="18" fill="#D9A25E" /><circle cx="98" cy="42" r="15" fill="#D9A25E" /><path d="M86 34c-6 2-8 12-4 18 4 0 6-6 6-10z" fill="#A86F33" /><ellipse cx="110" cy="47" rx="7" ry="5" fill="#F0C98B" /><circle cx="116" cy="45" r="2.2" fill="#2B211C" /><path d="M95 40q4 3 8 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M18 50c-8 0-12-8-6-12" stroke="#C98C45" strokeWidth="7" fill="none" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 130 70" className="sleepy-body"><ellipse cx="62" cy="48" rx="46" ry="20" fill="#E59A52" /><circle cx="98" cy="38" r="16" fill="#E59A52" /><path d="M86 26l3-12 9 9zM106 24l6-9 2 11z" fill="#E59A52" /><path d="M92 38q4 3 8 0M102 38q3 2 6 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M18 52c-10 0-14-10-6-14" stroke="#D07B36" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M40 34v10M54 31v10M68 31v10" stroke="#B5651D" strokeWidth="3" strokeLinecap="round" /></svg>
        )}
        <span className="zz">z</span><span className="zz">z</span><span className="zz">Z</span>
      </div>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Pull to refresh (touch screens)                                  */
/* ------------------------------------------------------------------ */

export function PullToRefresh() {
  const [pull, setPull] = useState(0);
  const [loading, setLoading] = useState(false);
  const start = useRef(null);
  const pullRef = useRef(0);

  useEffect(() => {
    if (!('ontouchstart' in window)) return undefined;
    const down = (e) => { start.current = window.scrollY <= 0 ? e.touches[0].clientY : null; };
    const move = (e) => {
      if (start.current == null) return;
      const d = Math.max(0, Math.min(110, (e.touches[0].clientY - start.current) * 0.5));
      pullRef.current = d; setPull(d);
    };
    const up = () => {
      if (start.current != null && pullRef.current > 70) { setLoading(true); setTimeout(() => window.location.reload(), 700); }
      else setPull(0);
      start.current = null; pullRef.current = 0;
    };
    window.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', up);
    return () => { window.removeEventListener('touchstart', down); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up); };
  }, []);

  if (!pull && !loading) return null;
  const ready = pull > 70 || loading;
  return (
    <div className={`ptr${ready ? ' ready' : ''}${loading ? ' loading' : ''}`} style={{ height: `${loading ? 80 : pull}px` }} role="status">
      <svg viewBox="0 0 120 44" aria-hidden="true">
        <g className="ptr-dog"><ellipse cx="80" cy="30" rx="14" ry="9" fill="#D9A25E" /><circle cx="66" cy="22" r="9" fill="#D9A25E" /><path d="M61 15c-4 0-5 7-3 11 3 0 4-4 4-7z" fill="#A86F33" /><circle cx="64" cy="20" r="1.6" fill="#2B211C" /><path d="M84 38v5M90 38v5M72 38v5" stroke="#C98C45" strokeWidth="4" strokeLinecap="round" /><path d="M94 26c6-2 8-8 6-12" stroke="#C98C45" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
        <path d="M58 26 4 26" stroke="#c0392b" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>{loading ? 'Refreshing…' : ready ? 'Let go to refresh' : 'Pull to refresh'}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Time-of-day greeting pet                                         */
/* ------------------------------------------------------------------ */

export function GreetingPet() {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' }).format(new Date()));
  if (h >= 5 && h < 12) {
    return (
      <span className="greet-pet morning" aria-hidden="true">
        <svg viewBox="0 0 40 40" className="greet-sun"><circle cx="20" cy="20" r="8" /><g><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5 32 32M8 32l3.5-3.5M28.5 11.5 32 8" /></g></svg>
        <svg viewBox="0 0 140 54" className="greet-stretch"><path d="M10 50c0-12 10-22 34-22h40c14 0 22 6 26 14" fill="#E59A52" /><circle cx="114" cy="30" r="13" fill="#E59A52" /><path d="M104 20l2-10 8 7zM120 18l6-8 2 10z" fill="#E59A52" /><path d="M14 50h10M30 50h10M86 50h10M100 50h10" stroke="#D07B36" strokeWidth="5" strokeLinecap="round" /><path d="M110 30q3 3 6 0" stroke="#2B211C" strokeWidth="2" fill="none" /></svg>
      </span>
    );
  }
  if (h >= 12 && h < 18) {
    return (
      <span className="greet-pet afternoon" aria-hidden="true">
        <svg viewBox="0 0 120 60" className="greet-play"><circle className="greet-ball" cx="20" cy="46" r="9" fill="#E5533D" /><g className="greet-dog"><ellipse cx="78" cy="40" rx="20" ry="11" fill="#D9A25E" /><circle cx="56" cy="30" r="11" fill="#D9A25E" /><path d="M50 22c-5 1-6 10-3 14 4 0 5-5 5-9z" fill="#A86F33" /><circle cx="53" cy="28" r="1.8" fill="#2B211C" /><ellipse cx="47" cy="34" rx="5" ry="3.5" fill="#F0C98B" /><circle cx="43" cy="33" r="1.7" fill="#2B211C" /><path d="M66 48v8M74 48v8M86 48v8M92 48v8" stroke="#C98C45" strokeWidth="4" strokeLinecap="round" /><path className="greet-wag" d="M97 36c6-3 8-9 6-13" stroke="#C98C45" strokeWidth="4" fill="none" strokeLinecap="round" /></g></svg>
      </span>
    );
  }
  return (
    <span className="greet-pet evening" aria-hidden="true">
      <svg viewBox="0 0 40 40" className="greet-moon"><path d="M26 6a14 14 0 1 0 8 22A12 12 0 0 1 26 6z" /></svg>
      <svg viewBox="0 0 130 60" className="greet-sleep"><ellipse cx="60" cy="44" rx="40" ry="14" fill="#D9A25E" /><circle cx="94" cy="38" r="13" fill="#D9A25E" /><path d="M84 32c-5 2-7 10-4 15 4 0 5-5 5-9z" fill="#A86F33" /><path d="M91 37q4 3 8 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" /><ellipse cx="105" cy="42" rx="6" ry="4.5" fill="#F0C98B" /></svg>
      <span className="zz">z</span><span className="zz">Z</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Weight chart                                                     */
/* ------------------------------------------------------------------ */

/** Weight from each visit (and the pet's current weight), as a small line chart. */
export function WeightChart({ consults, pet }) {
  const pts = (consults ?? []).filter((c) => c.weight_kg).map((c) => ({ date: c.visit_date, kg: Number(c.weight_kg) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (pts.length < 2) return null;
  const W = 320, H = 150, L = 40, R = 14, T = 18, B = 28;
  const kgs = pts.map((p) => p.kg);
  let lo = Math.min(...kgs), hi = Math.max(...kgs);
  const pad = Math.max(0.5, (hi - lo) * 0.25); lo = Math.max(0, lo - pad); hi += pad;
  const t0 = Date.parse(pts[0].date), t1 = Date.parse(pts[pts.length - 1].date) || t0 + 1;
  const x = (d) => L + ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const y = (kg) => T + (1 - (kg - lo) / (hi - lo)) * (H - T - B);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)} ${y(p.kg).toFixed(1)}`).join(' ');
  const ticks = [lo, (lo + hi) / 2, hi];
  const mon = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'short', timeZone: 'UTC' });
  const last = pts[pts.length - 1];
  const change = last.kg - pts[0].kg;
  return (
    <section className="op-section weight-card">
      <div className="op-section-head"><h2>{pet.name}’s weight</h2><span className="op-muted">{last.kg} kg · {change >= 0 ? '+' : ''}{change.toFixed(1)} kg since {mon(pts[0].date)}</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} className="weight-chart" role="img" aria-label={`Weight from ${pts.length} visits, latest ${last.kg} kg`}>
        {ticks.map((k) => <g key={k}><line x1={L} x2={W - R} y1={y(k)} y2={y(k)} className="wc-grid" /><text x={L - 6} y={y(k) + 4} className="wc-lbl" textAnchor="end">{k.toFixed(1)}</text></g>)}
        <path d={path} className="wc-line" />
        {pts.map((p) => <circle key={p.date + p.kg} cx={x(p.date)} cy={y(p.kg)} r="4.5" className="wc-dot"><title>{`${p.date}: ${p.kg} kg`}</title></circle>)}
        {pts.map((p, i) => (i === 0 || i === pts.length - 1 || pts.length <= 5) && <text key={`m${p.date}${i}`} x={x(p.date)} y={H - 8} className="wc-lbl" textAnchor="middle">{mon(p.date)}</text>)}
      </svg>
      <p className="op-muted small">Weighed at each clinic visit.</p>
    </section>
  );
}
