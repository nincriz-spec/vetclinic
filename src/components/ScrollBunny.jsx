import { useEffect, useRef, useState } from 'react';

/**
 * Inside the client account: a bunny hops along the bottom as the page scrolls,
 * showing how far down you are. It hops while you scroll, twitches its nose when
 * you stop, and finds a carrot at the end. Hidden when animations are off.
 */
export default function ScrollBunny() {
  const [p, setP] = useState(0);
  const [moving, setMoving] = useState(false);
  const [back, setBack] = useState(false);
  const last = useRef(0);
  const timer = useRef(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (next !== last.current) setBack(next < last.current);
      last.current = next;
      setP(next);
      setMoving(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMoving(false), 260);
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
  const x = 4 + p * 84;

  return (
    <div className={`sbun${moving ? ' moving' : ''}${done ? ' done' : ''}`} aria-hidden="true">
      <div className="sbun-carrot">
        <svg viewBox="0 0 40 24"><path className="sbun-carrot-body" d="M4 12 30 4c4-1 6 3 4 6l-4 4c-3 3-7 3-10 2z" /><path className="sbun-leaf" d="M33 6l6-5M34 9l6-1M32 4l2-4" /></svg>
      </div>
      <div className="sbun-bunny" style={{ left: `${x}%` }}>
        <div className="sbun-shadow" />
        <svg viewBox="0 0 64 56" className={back ? 'flip' : ''}>
          <circle className="sbun-tail" cx="12" cy="36" r="6" />
          <ellipse className="sbun-fur" cx="26" cy="38" rx="16" ry="12" />
          <ellipse className="sbun-belly" cx="30" cy="42" rx="9" ry="7" />
          <ellipse className="sbun-fur sbun-foot" cx="18" cy="49" rx="9" ry="3.6" />
          <ellipse className="sbun-fur sbun-paw" cx="38" cy="49" rx="4" ry="3" />
          <g className="sbun-ears">
            <ellipse className="sbun-fur" cx="40" cy="12" rx="4.5" ry="13" transform="rotate(-12 40 12)" />
            <ellipse className="sbun-inner" cx="40" cy="12" rx="2.2" ry="9.5" transform="rotate(-12 40 12)" />
            <ellipse className="sbun-fur" cx="48" cy="13" rx="4.5" ry="13" transform="rotate(14 48 13)" />
            <ellipse className="sbun-inner" cx="48" cy="13" rx="2.2" ry="9.5" transform="rotate(14 48 13)" />
          </g>
          <circle className="sbun-fur" cx="45" cy="30" r="11" />
          <circle cx="49" cy="27" r="1.9" className="sbun-eye" />
          <circle cx="44" cy="34" r="2.4" className="sbun-cheek" />
          <ellipse cx="55" cy="31" rx="1.8" ry="1.4" className="sbun-nose" />
        </svg>
      </div>
    </div>
  );
}
