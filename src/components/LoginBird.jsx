import { useEffect, useRef, useState } from 'react';

/**
 * A little parrot that lives on the login card.
 *  - flies in and perches on the card
 *  - flies over to whichever field you're typing in
 *  - covers its eyes while you type a password
 *  - gets a broken heart, clutches its chest and falls onto the Log in button
 *    (X eyes, tongue out, stars) when the login is wrong
 *  - flies away happily, dropping hearts, when the login works
 * mood: 'idle' | 'peek' | 'shy' | 'busy' | 'ko' | 'happy'
 * y: how far down the card to perch, in px.
 */
export default function LoginBird({ mood = 'idle', y = 0, x = 0 }) {
  const [flying, setFlying] = useState(true);
  const [entered, setEntered] = useState(false);
  const lastY = useRef(y);

  useEffect(() => {
    const t = setTimeout(() => { setFlying(false); setEntered(true); }, 1100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (lastY.current === y) return undefined;
    lastY.current = y;
    setFlying(true);
    const t = setTimeout(() => setFlying(false), 650);
    return () => clearTimeout(t);
  }, [y]);

  const ko = mood === 'ko';
  return (
    <>
    {mood === 'happy' && (
      // Hearts dropped along the parrot's flight path, each falling as it passes.
      <div className="lbird-hearts" style={{ '--y': `${y}px` }} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i + 1) / 13;
          const e = t * t;
          return <span key={i} style={{ '--i': i, left: `${-260 * e}px`, top: `${-420 * e}px` }}>♥</span>;
        })}
      </div>
    )}
    <div className={`lbird mood-${mood}${flying ? ' flying' : ''}${entered ? ' entered' : ''}`} style={{ '--y': `${y}px`, '--x': `${x}px` }} aria-hidden="true">
      {ko && (
        <div className="lbird-heartbreak">
          <svg viewBox="0 0 40 36"><path className="hb-l" d="M20 34 5 20C0 15 2 4 11 4c4 0 7 2 9 6l-3 6 4 5-3 7z" /><path className="hb-r" d="M20 34l4-6-4-5 3-6-3-7c2-4 5-6 9-6 9 0 11 11 6 16z" /></svg>
        </div>
      )}
      {ko && (
        <div className="lbird-stars">
          <span>★</span><span>★</span><span>★</span>
        </div>
      )}
      <div className="lbird-inner">
        <svg viewBox="0 0 70 64">
          {/* long tail feathers */}
          <path className="lbird-tail lbird-tail-red" d="M16 40 0 58l5 3 16-15z" />
          <path className="lbird-tail" d="M19 42 6 62l5 1 13-16z" />
          <path className="lbird-wing lbird-wing-back" d="M30 30c-10-8-20-6-24 2 8 1 14 6 24 6z" />
          <ellipse className="lbird-body" cx="32" cy="36" rx="16" ry="15" />
          <ellipse className="lbird-belly" cx="36" cy="41" rx="10" ry="9" />
          <circle className="lbird-body" cx="44" cy="21" r="12" />
          <path className="lbird-crest" d="M36 13c2-6 8-9 14-7-5 1-8 4-9 8z" />
          <circle className="lbird-eyering" cx="47" cy="18.5" r="5.2" />
          {/* eyes: open, covered (shy) or crosses (fainted) */}
          {ko ? (
            <g className="lbird-x"><path d="M44.5 16l5 5M49.5 16l-5 5" /></g>
          ) : (
            <g className="lbird-eye">
              <circle cx="47.5" cy="18.5" r="3" fill="#2B211C" />
              <circle cx="48.6" cy="17.4" r="1" fill="#fff" />
            </g>
          )}
          {/* hooked parrot beak */}
          <path className="lbird-beak" d={ko ? 'M53 18c6-2 11 2 10 9l-3-2c-1-2-4-3-7-2z' : 'M53 16c6-2 11 2 10 9l-3-3c-1-2-4-3-7-2z'} />
          <path className="lbird-beak-low" d={ko ? 'M53 23c2 0 5 0 6 3-3 2-5 1-6 0z' : 'M53 22c2 0 4 0 5 2-2 1-4 1-5 0z'} />
          {ko && <path className="lbird-tongue" d="M57 26c2 0 3 2 2 5-1 2-3 2-4 0 0-2 1-5 2-5z" />}
          <path className="lbird-wing lbird-wing-front" d="M34 31c-6-6-16-8-21-2 3 1 5 3 7 6 4 4 9 5 14 5z" />
          <path className="lbird-wingtip" d="M20 35c3 4 8 6 14 5l-1 4c-6 0-11-3-13-9z" />
          <g className="lbird-feet"><path d="M29 50v5M36 50v5M27 55h5M34 55h5" /></g>
        </svg>
      </div>
    </div>
    </>
  );
}
