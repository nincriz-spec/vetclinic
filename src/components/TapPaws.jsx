import { useEffect } from 'react';

const COLORS = ['#A0522D', '#E59A52', '#7FB685', '#8FB8DE', '#E5735F'];
const PAW = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="10" ry="8.5"/><ellipse cx="9" cy="15" rx="4.2" ry="5.2" transform="rotate(-18 9 15)"/><ellipse cx="16.5" cy="9" rx="4.2" ry="5.4"/><ellipse cx="24" cy="9" rx="4.2" ry="5.4"/><ellipse cx="31" cy="15" rx="4.2" ry="5.2" transform="rotate(18 31 15)"/></svg>';

/**
 * Inside the client account, every tap or click leaves a small paw print
 * that fades away within a second. Skipped when animations are turned off.
 */
export default function TapPaws() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let n = 0;
    const onDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const el = document.createElement('span');
      el.className = 'tap-paw';
      el.innerHTML = PAW;
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.style.color = COLORS[n++ % COLORS.length];
      el.style.setProperty('--r', `${Math.round(Math.random() * 50 - 25)}deg`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  return null;
}
