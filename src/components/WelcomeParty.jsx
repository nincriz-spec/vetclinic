import { useEffect, useMemo, useRef } from 'react';

const BALLOONS = ['#E5735F', '#F2C14E', '#7FB685', '#8FB8DE', '#E59A52', '#C9A0DC'];

function Balloon({ color }) {
  return (
    <svg viewBox="0 0 60 130" aria-hidden="true">
      <path d="M30 70q-4 14 3 26t-4 30" stroke="#8a7a6e" strokeWidth="1.2" fill="none" />
      <path d="M30 4C14 4 4 17 4 32c0 18 15 32 26 38 11-6 26-20 26-38C56 17 46 4 30 4z" fill={color} />
      <path d="m26 70 8 0-4 6z" fill={color} />
      <ellipse cx="19" cy="22" rx="5" ry="9" fill="#fff" opacity=".35" transform="rotate(20 19 22)" />
      <g fill="#fff" opacity=".85">
        <ellipse cx="30" cy="40" rx="7" ry="6" />
        <ellipse cx="21.5" cy="31" rx="2.6" ry="3.3" /><ellipse cx="27" cy="27" rx="2.6" ry="3.3" />
        <ellipse cx="33" cy="27" rx="2.6" ry="3.3" /><ellipse cx="38.5" cy="31" rx="2.6" ry="3.3" />
      </g>
    </svg>
  );
}

function Dog() {
  return (
    <svg viewBox="0 0 90 80" aria-hidden="true">
      <ellipse cx="18" cy="30" rx="11" ry="20" fill="#8B5A3C" transform="rotate(20 18 30)" />
      <ellipse cx="72" cy="30" rx="11" ry="20" fill="#8B5A3C" transform="rotate(-20 72 30)" />
      <ellipse cx="45" cy="44" rx="28" ry="27" fill="#D9A066" />
      <ellipse cx="45" cy="56" rx="15" ry="11" fill="#F3D9B8" />
      <circle cx="35" cy="40" r="3.8" fill="#2B211C" /><circle cx="55" cy="40" r="3.8" fill="#2B211C" />
      <circle cx="36.2" cy="38.6" r="1.2" fill="#fff" /><circle cx="56.2" cy="38.6" r="1.2" fill="#fff" />
      <ellipse cx="45" cy="51" rx="5" ry="3.6" fill="#2B211C" />
      <path d="M45 55v3M39 58q6 6 12 0" stroke="#2B211C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M42 60q3 8 6 0" fill="#E5735F" />
    </svg>
  );
}

function Cat() {
  return (
    <svg viewBox="0 0 90 80" aria-hidden="true">
      <path d="M20 34 22 8l20 14zM48 22 68 8l2 26z" fill="#E59A52" />
      <path d="M24 26 25 14l9 7zM56 21l9-7 1 12z" fill="#F6C9A8" />
      <ellipse cx="45" cy="46" rx="28" ry="25" fill="#E59A52" />
      <path d="M36 24q3 5 0 9M45 22v9M54 24q-3 5 0 9" stroke="#C97A3A" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M31 43q4-5 8 0M51 43q4-5 8 0" stroke="#2B211C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M42.5 50h5l-2.5 2.8z" fill="#D9707A" />
      <path d="M45 52.8q-2 3-5 1.6M45 52.8q2 3 5 1.6" stroke="#8a4b26" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="53" rx="5" ry="3" fill="#F08A7E" opacity=".5" /><ellipse cx="60" cy="53" rx="5" ry="3" fill="#F08A7E" opacity=".5" />
    </svg>
  );
}

/**
 * Shown once a new client account is made: paw balloons float up, and a
 * "family card" flips in with a dog and a cat waving over its top edge and a
 * Welcome stamp landing on it. Different on purpose from the booking burst.
 */
export default function WelcomeParty({ name, clinicName, children, actions, onClose }) {
  const closeRef = useRef(null);
  const balloons = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    color: BALLOONS[i % BALLOONS.length],
    left: 4 + ((i * 37) % 92) + Math.random() * 3,
    size: 46 + Math.random() * 30,
    delay: (i % 7) * 0.35 + Math.random() * 0.3,
    dur: 5 + Math.random() * 2.5,
    sway: 12 + Math.random() * 16,
  })), []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="wparty" role="dialog" aria-modal="true" aria-labelledby="wparty-title">
      <div className="wparty-sky" aria-hidden="true">
        {balloons.map((b, i) => (
          <span key={i} className="wparty-balloon" style={{
            left: `${b.left}%`, width: `${b.size}px`, '--delay': `${b.delay}s`, '--dur': `${b.dur}s`, '--sway': `${b.sway}px`,
          }}><Balloon color={b.color} /></span>
        ))}
      </div>

      <div className="wparty-wrap">
        <div className="wparty-pets" aria-hidden="true">
          <span className="wparty-pet wparty-dog"><Dog /><i className="wparty-wave" /></span>
          <span className="wparty-pet wparty-cat"><Cat /><i className="wparty-wave" /></span>
        </div>
        <section className="wparty-card">
          <div className="wparty-band">
            <span>{clinicName}</span>
            <span>Family card</span>
          </div>
          <div className="wparty-stamp" aria-hidden="true"><span>Welcome</span></div>
          <h1 id="wparty-title">Welcome to the family, {name}!</h1>
          <div className="wparty-body">{children}</div>
          <div className="wparty-actions">
            {actions}
            <button type="button" ref={closeRef} className="op-btn op-btn-light" onClick={onClose}>Close</button>
          </div>
        </section>
      </div>
    </div>
  );
}
