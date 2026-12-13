import { useEffect, useMemo, useRef } from 'react';
import Icon from './Icon.jsx';

const COLORS = ['#A0522D', '#E59A52', '#F2C14E', '#E5735F', '#7FB685', '#8FB8DE'];

/** One paw print: a pad and four toes. */
export function Paw({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="26" rx="10" ry="8.5" fill={color} />
      <ellipse cx="9" cy="15" rx="4.2" ry="5.2" fill={color} transform="rotate(-18 9 15)" />
      <ellipse cx="16.5" cy="9" rx="4.2" ry="5.4" fill={color} />
      <ellipse cx="24" cy="9" rx="4.2" ry="5.4" fill={color} />
      <ellipse cx="31" cy="15" rx="4.2" ry="5.2" fill={color} transform="rotate(18 31 15)" />
    </svg>
  );
}

/** Dog paw: chunkier pad, toes with little claw tips. */
export function DogPaw({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 19c6 0 11 6 11 11 0 4-3 6-6 6-2 0-3-1-5-1s-3 1-5 1c-3 0-6-2-6-6 0-5 5-11 11-11z" fill={color} />
      <ellipse cx="8" cy="17" rx="4" ry="5" fill={color} transform="rotate(-20 8 17)" />
      <ellipse cx="15.5" cy="9.5" rx="4" ry="5.2" fill={color} />
      <ellipse cx="24.5" cy="9.5" rx="4" ry="5.2" fill={color} />
      <ellipse cx="32" cy="17" rx="4" ry="5" fill={color} transform="rotate(20 32 17)" />
      <path d="M6 11l-1-3M15 3.5V1M25 3.5V1M34 11l1-3" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Cat paw: round heart-shaped pad and small round toes, no claws showing. */
export function CatPaw({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 20c-5 0-10 5-10 10 0 3 2 5 5 5 2 0 3-1.5 5-1.5S23 35 25 35c3 0 5-2 5-5 0-5-5-10-10-10z" fill={color} />
      <circle cx="9.5" cy="18" r="3.8" fill={color} />
      <circle cx="16" cy="11" r="4" fill={color} />
      <circle cx="24" cy="11" r="4" fill={color} />
      <circle cx="30.5" cy="18" r="3.8" fill={color} />
    </svg>
  );
}

/** Three cat claw scratches. */
export function Scratch({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M9 6c4 8 6 18 5 29M19 4c4 9 5 19 4 31M29 6c4 8 5 17 3 28" stroke={color} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const KINDS = {
  dog: ['dogpaw', 'dogpaw', 'dogpaw', 'bone', 'heart'],
  cat: ['catpaw', 'catpaw', 'catpaw', 'scratch', 'heart'],
  other: ['paw', 'paw', 'heart'],
};

function Bit({ kind, color }) {
  if (kind === 'heart') return <Heart color={color} />;
  if (kind === 'bone') return <Bone color={color} />;
  if (kind === 'dogpaw') return <DogPaw color={color} />;
  if (kind === 'catpaw') return <CatPaw color={color} />;
  if (kind === 'scratch') return <Scratch color={color} />;
  return <Paw color={color} />;
}

/** The pet-shaped mark for a species: dog paw, cat paw, or a plain paw for other pets. */
export function SpeciesPaw({ species, color }) {
  if (species === 'dog') return <DogPaw color={color} />;
  if (species === 'cat') return <CatPaw color={color} />;
  return <Paw color={color} />;
}

function Heart({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 35 6 21C1 16 4 6 12 6c4 0 6.5 2.5 8 5 1.5-2.5 4-5 8-5 8 0 11 10 6 15z" fill={color} />
    </svg>
  );
}

function Bone({ color }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M11 15a5 5 0 1 1 4-7l10 10a5 5 0 1 1 7 4 5 5 0 1 1-4 7L18 19a5 5 0 1 1-7-4z" fill={color} transform="rotate(10 20 20)" />
    </svg>
  );
}

/**
 * A pop-up that celebrates a booking: the card springs in and paw prints,
 * hearts and bones burst out and float down. Motion is skipped for people
 * who turn animations off.
 */
export default function Celebration({ title, children, actions, onClose, species = 'other', count = 34, waves = 1 }) {
  const closeRef = useRef(null);

  const bits = useMemo(() => Array.from({ length: count * waves }, (_, n) => {
    const wave = Math.floor(n / count);
    const i = n % count;
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 140 + Math.random() * 260;
    return {
      kind: (KINDS[species] ?? KINDS.other)[i % (KINDS[species] ?? KINDS.other).length],
      color: COLORS[i % COLORS.length],
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.75 - 90,
      fall: 220 + Math.random() * 260,
      spin: (Math.random() * 2 - 1) * 260,
      size: 18 + Math.random() * 22,
      delay: wave * 0.9 + Math.random() * 0.25,
      dur: 1.9 + Math.random() * 0.9,
    };
  }), [count, waves, species]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="party" role="dialog" aria-modal="true" aria-labelledby="party-title">
      <div className="party-burst" aria-hidden="true">
        {bits.map((b, i) => (
          <span
            key={i}
            className="party-bit"
            style={{
              '--x': `${b.x}px`, '--y': `${b.y}px`, '--fall': `${b.fall}px`, '--spin': `${b.spin}deg`,
              '--size': `${b.size}px`, '--delay': `${b.delay}s`, '--dur': `${b.dur}s`,
            }}
          >
            <Bit kind={b.kind} color={b.color} />
          </span>
        ))}
      </div>

      <section className="party-card">
        <div className="party-badge" aria-hidden="true">
          <span className="party-ring" />
          <span className="party-ring party-ring-2" />
          <span className="party-check"><Icon name="check" size={34} /></span>
          <span className="party-paw-trail">
            <SpeciesPaw species={species} color="#E59A52" /><SpeciesPaw species={species} color="#E59A52" /><SpeciesPaw species={species} color="#E59A52" />
          </span>
        </div>
        <h1 id="party-title">{title}</h1>
        <div className="party-body">{children}</div>
        <div className="party-actions">
          {actions}
          <button type="button" ref={closeRef} className="op-btn op-btn-light" onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

/**
 * A small toast that slides up when the clinic confirms a visit,
 * with a few paw prints popping out of it.
 */
export function ConfirmedToast({ title, children, onClose, species = 'other' }) {
  const bits = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    kind: species === 'cat' ? (i % 4 === 3 ? 'scratch' : 'catpaw') : species === 'dog' ? (i % 5 === 4 ? 'bone' : 'dogpaw') : 'paw',
    color: COLORS[i % COLORS.length],
    x: (Math.random() * 2 - 1) * 170,
    y: -60 - Math.random() * 110,
    fall: 60 + Math.random() * 60,
    spin: (Math.random() * 2 - 1) * 200,
    size: 20 + Math.random() * 14,
    delay: 0.35 + Math.random() * 0.3,
    dur: 1.4 + Math.random() * 0.6,
  })), [species]);

  useEffect(() => {
    const t = setTimeout(() => onClose?.(), 8000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="party-toast" role="status">
      <div className="party-burst" aria-hidden="true">
        {bits.map((b, i) => (
          <span key={i} className="party-bit" style={{
            '--x': `${b.x}px`, '--y': `${b.y}px`, '--fall': `${b.fall}px`, '--spin': `${b.spin}deg`,
            '--size': `${b.size}px`, '--delay': `${b.delay}s`, '--dur': `${b.dur}s`,
          }}><Bit kind={b.kind} color={b.color} /></span>
        ))}
      </div>
      <span className="party-toast-icon" aria-hidden="true"><Icon name="check" size={22} /></span>
      <div className="party-toast-text"><strong>{title}</strong><span>{children}</span></div>
      <button type="button" className="party-toast-x" onClick={onClose} aria-label="Dismiss">×</button>
    </div>
  );
}
