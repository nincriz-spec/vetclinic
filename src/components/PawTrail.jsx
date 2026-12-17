import { useEffect } from 'react';

/** A small paw print appears wherever someone taps or clicks, then fades. Off when animations are off. */
export default function PawTrail() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const on = (e) => {
      if (e.button > 0 || e.target.closest?.('input, textarea, select, [contenteditable], .modal, .no-paws')) return;
      if (document.querySelectorAll('.paw-tap').length > 8) return;
      const el = document.createElement('span');
      el.className = 'paw-tap';
      el.setAttribute('aria-hidden', 'true');
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      el.style.setProperty('--r', `${Math.round(Math.random() * 50 - 25)}deg`);
      el.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="10" cy="12" r="5"/><circle cx="20" cy="7" r="5"/><circle cx="30" cy="12" r="5"/><ellipse cx="20" cy="27" rx="10" ry="8"/></svg>';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    };
    window.addEventListener('pointerdown', on, { passive: true });
    return () => window.removeEventListener('pointerdown', on);
  }, []);
  return null;
}
