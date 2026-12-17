import { useMemo } from 'react';
import { currentSeason } from '../utils/season.js';

const SHAPES = {
  christmas: { n: 26, make: () => <span className="sfx-snow" /> },
  newyear: { n: 28, make: (i) => <span className="sfx-confetti" style={{ background: ['#E0624F', '#E0A81E', '#5AA36F', '#4F8FE0', '#C9772F'][i % 5] }} /> },
  valentine: { n: 16, make: () => <svg className="sfx-heart" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.8 8 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.8 3.5 4.2 7.2C19.5 16.4 12 21 12 21z" fill="#E86A7A" /></svg> },
  halloween: { n: 14, make: (i) => (i % 3 === 0
    ? <svg className="sfx-bat" viewBox="0 0 40 20"><path d="M20 8c-2-4-6-6-10-5 2 1 2 4 0 5-3-2-7-1-10 2 4-1 7 1 8 4 2-2 5-2 7 1 1-3 3-4 5-4s4 1 5 4c2-3 5-3 7-1 1-3 4-5 8-4-3-3-7-4-10-2-2-1-2-4 0-5-4-1-8 1-10 5z" fill="#3a2a22" /></svg>
    : <svg className="sfx-leaf" viewBox="0 0 24 24"><path d="M12 2C6 8 4 14 12 22c8-8 6-14 0-20z" fill={i % 2 ? '#D9822B' : '#B5602F'} /></svg>) },
};

/** Gentle falling snow, confetti, hearts or leaves for the season. Not on printouts; off when animations are off. */
export default function SeasonFx() {
  const season = currentSeason();
  const items = useMemo(() => {
    const s = SHAPES[season];
    if (!s) return [];
    return Array.from({ length: s.n }, (_, i) => ({
      i, el: s.make(i),
      left: (i * 37) % 100, dur: 9 + ((i * 7) % 9), delay: -((i * 13) % 17), size: 0.6 + ((i * 5) % 6) / 10, drift: ((i % 5) - 2) * 18,
    }));
  }, [season]);
  if (!items.length) return null;
  return (
    <div className={`sfx sfx-${season} no-print`} aria-hidden="true">
      {items.map((p) => (
        <span key={p.i} className="sfx-p" style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, '--s': p.size, '--drift': `${p.drift}px` }}>{p.el}</span>
      ))}
    </div>
  );
}
