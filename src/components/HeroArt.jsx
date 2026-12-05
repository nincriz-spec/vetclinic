// Hero illustration: a dog and a cat on the clinic's teal field.
// Swap for a real photo of the clinic when a client provides one.
export default function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 520 440" role="img" aria-label="Illustration of a dog and a cat at the clinic">
      <rect x="20" y="20" width="480" height="400" rx="28" fill="#0F6B63" />
      <circle cx="380" cy="130" r="120" fill="#13817A" />
      <rect x="392" y="52" width="64" height="64" rx="14" fill="#FFFFFF" />
      <path d="M416 64h16v16h16v16h-16v16h-16V96h-16V80h16z" fill="#0F6B63" />
      <rect x="20" y="352" width="480" height="68" rx="0" fill="#0B5A53" />
      <path d="M20 352h480v40a28 28 0 0 1-28 28H48a28 28 0 0 1-28-28z" fill="#0B5A53" />
      <ellipse cx="300" cy="356" rx="120" ry="12" fill="#08443F" />
      <ellipse cx="150" cy="358" rx="62" ry="9" fill="#08443F" />
      {/* dog */}
      <path d="M212 300c-40-6-52-52-30-72" stroke="#E9B98F" strokeWidth="18" fill="none" strokeLinecap="round" />
      <ellipse cx="290" cy="282" rx="86" ry="74" fill="#F2C9A0" />
      <path d="M210 285a86 74 0 0 0 80 72l-6-42c-28-5-54-17-74-30z" fill="#E2AE80" />
      <ellipse cx="338" cy="272" rx="38" ry="62" fill="#FFF4EA" />
      <rect x="322" y="288" width="26" height="70" rx="13" fill="#F2C9A0" />
      <rect x="354" y="288" width="26" height="70" rx="13" fill="#EBBC90" />
      <path d="M306 218q36 18 76 0" stroke="#E5533D" strokeWidth="14" fill="none" strokeLinecap="round" />
      <circle cx="344" cy="238" r="9" fill="#FFD23F" />
      <circle cx="350" cy="160" r="56" fill="#F2C9A0" />
      <path d="M306 132c-26 0-38 42-26 78 15 8 29-5 33-26z" fill="#C98B5E" />
      <ellipse cx="392" cy="182" rx="34" ry="24" fill="#FFF4EA" />
      <ellipse cx="420" cy="172" rx="10" ry="8" fill="#0F1B1E" />
      <circle cx="365" cy="148" r="7" fill="#0F1B1E" />
      <circle cx="367.5" cy="145.5" r="2.2" fill="#FFFFFF" />
      <path d="M384 200q12 8 24 2" stroke="#0F1B1E" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* cat */}
      <path d="M190 344c42 0 58-34 34-60" stroke="#D9DEE0" strokeWidth="13" fill="none" strokeLinecap="round" />
      <ellipse cx="148" cy="306" rx="48" ry="56" fill="#FFFFFF" />
      <path d="M100 306a48 56 0 0 0 48 56v-34c-20-3-37-12-48-22z" fill="#DCE3E5" />
      <path d="M124 268q24-7 48 0M121 290q28-7 56 0" stroke="#C9D2D5" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="128" y="322" width="18" height="38" rx="9" fill="#FFFFFF" />
      <rect x="151" y="322" width="18" height="38" rx="9" fill="#EEF1F2" />
      <path d="M118 214l-5-36 26 20zM182 214l5-36-26 20z" fill="#FFFFFF" />
      <path d="M120 207l-2-19 13 10zM180 207l2-19-13 10z" fill="#F7B6A3" />
      <circle cx="150" cy="226" r="36" fill="#FFFFFF" />
      <path d="M136 200q14-6 28 0" stroke="#C9D2D5" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="137" cy="226" rx="5" ry="7" fill="#2A8C5A" />
      <ellipse cx="163" cy="226" rx="5" ry="7" fill="#2A8C5A" />
      <ellipse cx="137" cy="227" rx="1.8" ry="5" fill="#0F1B1E" />
      <ellipse cx="163" cy="227" rx="1.8" ry="5" fill="#0F1B1E" />
      <path d="M146 239l4 4 4-4z" fill="#F08C8C" />
    </svg>
  );
}
