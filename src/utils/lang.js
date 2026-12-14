import { createElement, useSyncExternalStore } from 'react';

/**
 * English / Filipino switch for the main buttons and menus.
 * Text is written in English in the code; FIL below gives the Filipino.
 * Anything not listed stays in English.
 */
const FIL = {
  Services: 'Serbisyo',
  Veterinarians: 'Mga Beterinaryo',
  About: 'Tungkol sa Amin',
  Contact: 'Makipag-ugnayan',
  'Log in': 'Mag-log in',
  'Log out': 'Mag-log out',
  'My account': 'Aking Account',
  'Book appointment': 'Mag-book',
  'Book an appointment': 'Mag-book ng appointment',
  Home: 'Home',
  'My pets': 'Aking Alaga',
  Book: 'Mag-book',
  Visits: 'Mga Bisita',
  Invoices: 'Mga Resibo',
  'Create free account': 'Gumawa ng libreng account',
  Continue: 'Magpatuloy',
  'How was {name}’s visit?': 'Kumusta ang bisita ni {name}?',
  'Anything you’d like to tell the clinic? (optional)': 'May gusto ka bang sabihin sa clinic? (hindi kailangan)',
  Send: 'Ipadala',
  'Not now': 'Mamaya na lang',
  'Thank you for your feedback! 💛': 'Salamat sa iyong feedback! 💛',
  'Invite a friend': 'Mag-imbita ng kaibigan',
  'Share your link. When a friend joins, you both get a treat from the clinic (ask the front desk for details).':
    'I-share ang iyong link. Kapag sumali ang kaibigan mo, pareho kayong may regalo mula sa clinic (magtanong sa front desk).',
  'Share my link': 'I-share ang link ko',
  'Link copied ✓': 'Nakopya na ✓',
  '✨ Grooming before & after': '✨ Grooming: bago at pagkatapos',
  Before: 'Bago',
  After: 'Pagkatapos',
  'Join the line': 'Pumila',
  'Your number': 'Ang numero mo',
  'Book a visit': 'Mag-book ng bisita',
};

const KEY = 'cn-lang';
let lang = 'en';
try { lang = localStorage.getItem(KEY) === 'fil' ? 'fil' : 'en'; } catch { /* ignore */ }
const subs = new Set();
if (typeof document !== 'undefined') document.documentElement.lang = lang === 'fil' ? 'fil' : 'en';

export function setLang(next) {
  lang = next === 'fil' ? 'fil' : 'en';
  try { localStorage.setItem(KEY, lang); } catch { /* ignore */ }
  document.documentElement.lang = lang;
  subs.forEach((f) => f());
}

export function t(text, vars) {
  let out = (lang === 'fil' && FIL[text]) || text;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
}

/** Re-renders the component when the language changes; returns [lang, t]. */
export function useLang() {
  const l = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => lang, () => 'en');
  return [l, t];
}

/** Small "EN | FIL" switch. */
export function LangSwitch({ className = '' }) {
  const [l] = useLang();
  return createElement('div', { className: 'lang-switch ' + className, role: 'group', 'aria-label': 'Language' },
    createElement('button', { type: 'button', 'aria-pressed': l === 'en', onClick: () => setLang('en') }, 'EN'),
    createElement('button', { type: 'button', 'aria-pressed': l === 'fil', onClick: () => setLang('fil') }, 'FIL'));
}
