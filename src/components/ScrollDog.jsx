import { useEffect, useRef, useState } from 'react';

/**
 * A little dog on a leash walks along the bottom of the screen as the page
 * scrolls: its position shows how far down the page you are. It trots while
 * you scroll, sits and wags when you stop, and finds a bone at the end.
 * Hidden for people who turn animations off.
 */
export default function ScrollDog({ kind = 'dog' }) {
  const [p, setP] = useState(0);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(false);
  const [w, setW] = useState(() => (typeof window === 'undefined' ? 1000 : window.innerWidth));
  const last = useRef(0);
  const timer = useRef(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setBack(next < last.current);
      last.current = next;
      setP(next);
      setW(window.innerWidth);
      setMoving(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMoving(false), 220);
    };
    update();
    setMoving(false);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      clearTimeout(timer.current);
    };
  }, []);

  const done = p > 0.985;
  // The dog travels from 4% to 88% of the track; the leash runs from the left edge to its collar.
  const x = 4 + p * 84;
  const collar = (x / 100) * w + (back ? -14 : 14);

  return (
    <div className={`sdog is-${kind}${moving ? ' moving' : ''}${done ? ' done' : ''}`} aria-hidden="true">
      <div className="sdog-track" />
      <svg className="sdog-leash" viewBox={`0 0 ${w} 30`} preserveAspectRatio="none">
        {/* From the left edge (the owner's hand, off screen) to the dog's collar. */}
        <path d={`M0 26 Q ${(collar) / 2} ${moving ? 26 : 32} ${collar} 9`} />
      </svg>
      <div className="sdog-bone" style={{ left: '93%' }}>
        {kind === 'cat' ? (
          <svg viewBox="0 0 40 20" className="sdog-fish"><path d="M4 10c6-8 18-9 26 0-8 9-20 8-26 0zM30 10l8-7v14z" /><circle cx="10" cy="8.5" r="1.4" /></svg>
        ) : (
          <svg viewBox="0 0 40 20"><path d="M8 6a4 4 0 1 1 3-4h18a4 4 0 1 1 3 4 4 4 0 1 1-3 8H11a4 4 0 1 1-3-8z" /></svg>
        )}
      </div>
      <div className="sdog-dog" style={{ left: `${x}%` }}>
{kind === 'cat' ? (
        <svg viewBox="0 0 64 44" className={back ? 'flip' : ''}>
          <g className="sdog-tail"><path d="M10 24c-7-2-9-10-5-16" /></g>
          <ellipse className="scat-body" cx="26" cy="25" rx="16" ry="8" />
          <path className="scat-stripe" d="M20 18v6M26 17v6M32 18v6" />
          <g className="sdog-legs">
            <rect className="l1 scat-leg" x="13" y="29" width="4.5" height="12" rx="2.2" />
            <rect className="l2 scat-leg" x="19" y="29" width="4.5" height="12" rx="2.2" />
            <rect className="l3 scat-leg" x="30" y="29" width="4.5" height="12" rx="2.2" />
            <rect className="l4 scat-leg" x="36" y="29" width="4.5" height="12" rx="2.2" />
          </g>
          <g className="sdog-head">
            <path className="scat-body" d="M39 10l2-8 6 6z M51 8l6-6 1 9z" />
            <ellipse className="scat-body" cx="48" cy="15" rx="10" ry="8.5" />
            <ellipse cx="54" cy="18" rx="4.5" ry="3.4" className="scat-muzzle" />
            <path d="M54.5 16.5l1.6 1.3 1.6-1.3z" className="sdog-nose" />
            <ellipse cx="50" cy="12.5" rx="1.5" ry="2" className="sdog-eye" />
            <path d="M56 19h6M56 20.5l5 1.5" className="scat-whisker" />
            <path d="M42 22h7" className="sdog-collar" />
          </g>
        </svg>
        ) : (
        <svg viewBox="0 0 64 44" className={back ? 'flip' : ''}>
          <g className="sdog-tail"><path d="M10 20c-6-3-8-9-6-13" /></g>
          <ellipse className="sdog-body" cx="26" cy="24" rx="17" ry="9" />
          <g className="sdog-legs">
            <rect className="l1" x="13" y="28" width="5" height="13" rx="2.5" />
            <rect className="l2" x="19" y="28" width="5" height="13" rx="2.5" />
            <rect className="l3" x="31" y="28" width="5" height="13" rx="2.5" />
            <rect className="l4" x="37" y="28" width="5" height="13" rx="2.5" />
          </g>
          <g className="sdog-head">
            <ellipse cx="47" cy="14" rx="10" ry="9" className="sdog-body" />
            <ellipse cx="55" cy="17" rx="6" ry="4.5" className="sdog-snout" />
            <circle cx="59.5" cy="15.5" r="1.8" className="sdog-nose" />
            <circle cx="49" cy="11" r="1.6" className="sdog-eye" />
            <path d="M41 6c-5 1-6 8-3 13 3 0 4-4 4-7z" className="sdog-ear" />
            <path d="M42 22h7" className="sdog-collar" />
          </g>
        </svg>
        )}
      </div>
    </div>
  );
}
