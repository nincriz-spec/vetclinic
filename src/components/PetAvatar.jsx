// A friendly illustrated portrait for a pet, drawn by species (no photo needed).
// The background colour is picked from the pet's name so each pet keeps its own colour.

const GROUNDS = ['#FDE3CC', '#DFF3E6', '#DCECFB', '#FDF0C8', '#ECE4FB', '#FDE2E2'];

export function petTone(name = '') {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return GROUNDS[h % GROUNDS.length];
}

function Dog() {
  return (
    <g>
      <path d="M22 38c-8 6-9 26-1 32 5 3 10-2 11-9l2-18z" fill="#B97A3C" />
      <path d="M78 38c8 6 9 26 1 32-5 3-10-2-11-9l-2-18z" fill="#B97A3C" />
      <ellipse cx="50" cy="52" rx="27" ry="28" fill="#E3A95E" />
      <ellipse cx="50" cy="66" rx="15" ry="12" fill="#F6D9A8" />
      <circle cx="40" cy="48" r="3.6" fill="#2B211C" /><circle cx="41.2" cy="46.8" r="1.1" fill="#fff" />
      <circle cx="60" cy="48" r="3.6" fill="#2B211C" /><circle cx="61.2" cy="46.8" r="1.1" fill="#fff" />
      <ellipse cx="50" cy="60" rx="5.5" ry="4" fill="#2B211C" />
      <path d="M44 66c3 3 9 3 12 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M47 68c0 5 6 5 6 0z" fill="#E56F6F" />
    </g>
  );
}

function Cat() {
  return (
    <g>
      <path d="M26 40L28 14l20 16z" fill="#E08A3C" /><path d="M74 40L72 14 52 30z" fill="#E08A3C" />
      <path d="M31 34l1-12 9 8z" fill="#F7C4A5" /><path d="M69 34l-1-12-9 8z" fill="#F7C4A5" />
      <ellipse cx="50" cy="54" rx="28" ry="25" fill="#F0A257" />
      <path d="M50 30v10M42 31l2 8M58 31l-2 8" stroke="#C26A24" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="64" rx="14" ry="10" fill="#FCE8D2" />
      <ellipse cx="39" cy="51" rx="4" ry="5" fill="#9DB45A" /><ellipse cx="39" cy="51.5" rx="1.4" ry="4" fill="#2B211C" />
      <ellipse cx="61" cy="51" rx="4" ry="5" fill="#9DB45A" /><ellipse cx="61" cy="51.5" rx="1.4" ry="4" fill="#2B211C" />
      <path d="M47 60l3 3 3-3z" fill="#E56F6F" />
      <path d="M50 63v3M46 67c2 2 6 2 8 0" stroke="#2B211C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M22 60l14 2M22 66l14-1M78 60l-14 2M78 66l-14-1" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

function Rabbit() {
  return (
    <g>
      <ellipse cx="38" cy="24" rx="7" ry="20" fill="#D9D2CC" /><ellipse cx="38" cy="25" rx="3.2" ry="14" fill="#F5C4C4" />
      <ellipse cx="62" cy="24" rx="7" ry="20" fill="#D9D2CC" /><ellipse cx="62" cy="25" rx="3.2" ry="14" fill="#F5C4C4" />
      <ellipse cx="50" cy="58" rx="25" ry="23" fill="#ECE6E0" />
      <circle cx="41" cy="54" r="3.4" fill="#2B211C" /><circle cx="42" cy="53" r="1" fill="#fff" />
      <circle cx="59" cy="54" r="3.4" fill="#2B211C" /><circle cx="60" cy="53" r="1" fill="#fff" />
      <path d="M47 62l3 2.5 3-2.5z" fill="#E58A9A" />
      <path d="M50 64.5v3M46 69c2 1.6 6 1.6 8 0" stroke="#2B211C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="35" cy="63" r="4" fill="#F7C6C6" opacity=".7" /><circle cx="65" cy="63" r="4" fill="#F7C6C6" opacity=".7" />
    </g>
  );
}

function Bird() {
  return (
    <g>
      <ellipse cx="50" cy="56" rx="26" ry="26" fill="#F4C542" />
      <path d="M48 30c-2-8 4-12 8-10-4 2-4 6-2 10z" fill="#E8A92A" />
      <ellipse cx="66" cy="66" rx="10" ry="14" fill="#E8A92A" transform="rotate(-25 66 66)" />
      <circle cx="42" cy="50" r="3.6" fill="#2B211C" /><circle cx="43" cy="49" r="1.1" fill="#fff" />
      <path d="M50 54l10 4-10 4z" fill="#E8763A" />
      <circle cx="37" cy="60" r="4" fill="#F59B6B" opacity=".6" />
    </g>
  );
}

function Hamster() {
  return (
    <g>
      <circle cx="32" cy="34" r="8" fill="#C98C55" /><circle cx="32" cy="34" r="4" fill="#F5C4C4" />
      <circle cx="68" cy="34" r="8" fill="#C98C55" /><circle cx="68" cy="34" r="4" fill="#F5C4C4" />
      <ellipse cx="50" cy="56" rx="28" ry="25" fill="#E2AA74" />
      <ellipse cx="50" cy="65" rx="18" ry="13" fill="#FBEBD8" />
      <circle cx="40" cy="52" r="3.4" fill="#2B211C" /><circle cx="41" cy="51" r="1" fill="#fff" />
      <circle cx="60" cy="52" r="3.4" fill="#2B211C" /><circle cx="61" cy="51" r="1" fill="#fff" />
      <ellipse cx="50" cy="59" rx="3" ry="2.2" fill="#E58A9A" />
      <path d="M46 63c2 2 6 2 8 0" stroke="#2B211C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Reptile() {
  return (
    <g>
      <ellipse cx="50" cy="58" rx="28" ry="20" fill="#7FB069" />
      <path d="M28 52c4-14 40-14 44 0" fill="#6A9A56" />
      <circle cx="38" cy="46" r="6" fill="#F4F1DE" /><circle cx="38" cy="46" r="3" fill="#2B211C" />
      <circle cx="62" cy="46" r="6" fill="#F4F1DE" /><circle cx="62" cy="46" r="3" fill="#2B211C" />
      <path d="M36 66c8 5 20 5 28 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="58" r="1.2" fill="#2B211C" /><circle cx="54" cy="58" r="1.2" fill="#2B211C" />
    </g>
  );
}

function Paw() {
  return (
    <g fill="#A2532E">
      <ellipse cx="34" cy="40" rx="6" ry="8" /><ellipse cx="50" cy="33" rx="6" ry="8" /><ellipse cx="66" cy="40" rx="6" ry="8" />
      <path d="M50 50c-10 0-17 10-17 17 0 6 5 8 10 7 3-1 5-2 7-2s4 1 7 2c5 1 10-1 10-7 0-7-7-17-17-17z" />
    </g>
  );
}

const ART = { dog: Dog, cat: Cat, rabbit: Rabbit, bird: Bird, hamster: Hamster, guinea_pig: Hamster, reptile: Reptile };

export default function PetAvatar({ pet, size = 64, ring = false, className = '' }) {
  const Art = ART[pet?.species] ?? Paw;
  return (
    <span className={`pet-avatar${ring ? ' ring' : ''} ${className}`} style={{ width: size, height: size, background: petTone(pet?.name) }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width="100%" height="100%"><Art /></svg>
    </span>
  );
}
