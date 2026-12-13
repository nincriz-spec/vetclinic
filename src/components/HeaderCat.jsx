import { useEffect, useRef, useState } from 'react';

/**
 * A ginger cat that peeks up over the bottom edge of the header every so often.
 * Its eyes follow the pointer, and it ducks back down if you get too close.
 * Hidden for people who turn animations off.
 */
export default function HeaderCat() {
  const [up, setUp] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const ref = useRef(null);

  // Peek: wait 6–11 s, stay up about 4 s, duck, repeat.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let t;
    const cycle = (first) => {
      t = setTimeout(() => {
        setUp(true);
        t = setTimeout(() => { setUp(false); cycle(false); }, 4200);
      }, first ? 2500 : 6000 + Math.random() * 5000);
    };
    cycle(true);
    return () => clearTimeout(t);
  }, []);

  // Blink once while up.
  useEffect(() => {
    if (!up) return undefined;
    const t = setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 160); }, 1600);
    return () => clearTimeout(t);
  }, [up]);

  // Eyes follow the pointer.
  useEffect(() => {
    const move = (e) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      setLook({ x: (dx / d) * 2.2, y: (dy / d) * 1.6 });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <div className={`hcat${up ? ' up' : ''}`} ref={ref} aria-hidden="true" onPointerEnter={() => setUp(false)}>
      <svg viewBox="0 0 80 60">
        <g className="hcat-arms"><rect x="13" y="4" width="11" height="26" rx="5.5" fill="#D98A45" /><rect x="56" y="4" width="11" height="26" rx="5.5" fill="#D98A45" /></g>
        <g className="hcat-body" transform="translate(0 8)">
          <path d="M14 20 17 2l13 11z" fill="#E59A52" />
          <path d="M50 13 63 2l3 18z" fill="#E59A52" />
          <path d="M18 16 19 7l6 5z" fill="#F6C9A8" />
          <path d="M55 12l6-5 1 9z" fill="#F6C9A8" />
          <ellipse cx="40" cy="30" rx="28" ry="21" fill="#E59A52" />
          <path d="M30 12q3 5 0 9M40 10v9M50 12q-3 5 0 9" stroke="#C97A3A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <g transform={`translate(${look.x} ${look.y})`}>
            {blink ? (
              <path d="M26 26h7M47 26h7" stroke="#2B211C" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx="29.5" cy="26" rx="3.6" ry="4.2" fill="#2B211C" />
                <ellipse cx="50.5" cy="26" rx="3.6" ry="4.2" fill="#2B211C" />
                <circle cx="30.8" cy="24.4" r="1.2" fill="#fff" />
                <circle cx="51.8" cy="24.4" r="1.2" fill="#fff" />
              </>
            )}
          </g>
          <path d="M37.5 32h5l-2.5 2.6z" fill="#D9707A" />
          <path d="M40 34.6q-2 2.6-5 1.4M40 34.6q2 2.6 5 1.4" stroke="#8a4b26" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <path d="M22 33h-12M22 36l-11 3M58 33h12M58 36l11 3" stroke="#fff" strokeWidth="1" opacity=".8" strokeLinecap="round" />
        </g>
        <g className="hcat-paws">
          <ellipse cx="18.5" cy="5" rx="8" ry="5.2" fill="#F0B27A" />
          <ellipse cx="61.5" cy="5" rx="8" ry="5.2" fill="#F0B27A" />
          <path d="M15 7v3M18.5 7.5v3M22 7v3M58 7v3M61.5 7.5v3M65 7v3" stroke="#C97A3A" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
