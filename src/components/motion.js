import { useEffect } from 'react';

// Public pages: header shadow on scroll, and sections that rise in as you scroll.
const REVEAL = [
  '.section-head', '.section-title', '.service', '.vet', '.steps li', '.feature',
  '.app-show-copy > *', '.phone-wrap', '.visit-card', '.map-card', '.cta-inner',
  '.page-head .container > *', '.story > *', '.values > *', '.facilities',
].join(', ');

export function useScrollEffects(pathname) {
  useEffect(() => {
    const header = document.querySelector('.header');
    const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = [...document.querySelectorAll(REVEAL)].filter((el) => !el.closest('.op') && !el.classList.contains('in'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach((el) => {
      const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--i', String(Math.min(Math.max(i, 0), 6)));
      el.classList.add('reveal');
      io.observe(el);
    });
    // Never leave anything hidden: show the rest after a moment.
    const t = setTimeout(() => els.forEach((el) => el.classList.add('in')), 4000);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [pathname]);
}
