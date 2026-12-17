import { currentSeason } from '../utils/season.js';
// Illustrated clinic lounge with a golden retriever and a grey cat.
// Used when no hero photo is set in content/clinic.js (heroImage).
function SantaHat({ x1, x2, y, tipX, tipY }) {
  return (
    <g className="hs-hat">
      <path d={`M${x1} ${y} C ${x1 + 8} ${y - 56}, ${tipX - 40} ${tipY - 6}, ${tipX} ${tipY} C ${tipX - 6} ${tipY + 26}, ${x2 - 6} ${y - 34}, ${x2} ${y} Z`} fill="#D33A35" />
      <path d={`M${x1 + 20} ${y - 18} C ${x1 + 40} ${y - 44}, ${tipX - 50} ${tipY + 4}, ${tipX - 14} ${tipY + 4}`} stroke="#B32B27" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".6" />
      <rect x={x1 - 8} y={y - 10} width={x2 - x1 + 16} height="22" rx="11" fill="#FFF8F0" />
      <circle cx={tipX} cy={tipY} r="13" fill="#FFF8F0" />
    </g>
  );
}

export default function HeroScene() {
  const xmas = currentSeason() === 'christmas';
  return (
    <svg className="hero-scene" viewBox="0 0 960 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hs-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3ECE1" /><stop offset="1" stopColor="#E7DAC6" /></linearGradient>
        <linearGradient id="hs-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFDF8" /><stop offset="1" stopColor="#F1E6D4" /></linearGradient>
        <radialGradient id="hs-glow" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#FFF8EA" stopOpacity="0.9" /><stop offset="1" stopColor="#FFF8EA" stopOpacity="0" /></radialGradient>
        <linearGradient id="hs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCCAB0" /><stop offset="1" stopColor="#CDB797" /></linearGradient>
        <linearGradient id="hs-sofa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A5040" /><stop offset="1" stopColor="#5F3D30" /></linearGradient>
        <linearGradient id="hs-fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E7B46F" /><stop offset="1" stopColor="#C98C45" /></linearGradient>
        <linearGradient id="hs-cat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E59A52" /><stop offset="1" stopColor="#C46D2C" /></linearGradient>
      </defs>

      <rect width="960" height="640" fill="url(#hs-wall)" />
      {/* arched window */}
      <path d="M520 470V170a140 140 0 0 1 280 0v300z" fill="#E3D4BD" />
      <path d="M534 470V172a126 126 0 0 1 252 0v298z" fill="url(#hs-light)" />
      <path d="M660 46v424M534 250h252" stroke="#E3D4BD" strokeWidth="8" />
      <circle className="hs-glow" cx="660" cy="250" r="260" fill="url(#hs-glow)" />
      {/* shelf with jars and plant */}
      <rect x="836" y="228" width="124" height="8" rx="2" fill="#CDB797" />
      <rect x="850" y="196" width="26" height="32" rx="6" fill="#F7F1E6" stroke="#D8C7AC" />
      <rect x="884" y="186" width="20" height="42" rx="6" fill="#B8915A" opacity="0.75" />
      <path d="M930 228c-6-26 4-44 18-52M930 228c2-22-10-36-24-40M930 228c10-18 26-22 34-20" stroke="#7E9483" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="836" y="338" width="124" height="8" rx="2" fill="#CDB797" />
      <rect x="856" y="300" width="40" height="38" rx="8" fill="#F7F1E6" stroke="#D8C7AC" />
      <rect x="906" y="310" width="22" height="28" rx="6" fill="#E2D2B8" />
      {/* floor */}
      <rect y="470" width="960" height="170" fill="url(#hs-floor)" />
      <ellipse cx="450" cy="600" rx="300" ry="34" fill="#BFA785" opacity="0.6" />
      <g transform="translate(-230 0)">
      {/* sofa */}
      <rect x="430" y="392" width="530" height="120" rx="34" fill="url(#hs-sofa)" />
      <rect x="430" y="470" width="530" height="66" rx="22" fill="#563628" />
      <rect x="452" y="536" width="16" height="30" rx="6" fill="#8C7356" />
      <rect x="920" y="536" width="16" height="30" rx="6" fill="#8C7356" />
      <rect x="452" y="432" width="160" height="62" rx="24" fill="#8C604C" />
      </g>
      <g transform="translate(-320 0)">
      {/* golden retriever */}
      <ellipse cx="676" cy="574" rx="150" ry="16" fill="#8C7356" opacity="0.28" />
      <path className="hs-dog-tail" d="M590 520c-46-6-64-58-40-92" stroke="#C98C45" strokeWidth="26" fill="none" strokeLinecap="round" />
      <path d="M580 530c0-82 44-142 108-142s100 54 100 128c0 40-14 58-34 58H612c-20 0-32-14-32-44z" fill="url(#hs-fur)" />
      <path d="M700 396c40 10 66 58 64 116l-30 6c4-50-10-96-34-122z" fill="#F0C98B" opacity="0.8" />
      <rect x="672" y="470" width="36" height="104" rx="18" fill="#E2A960" />
      <rect x="718" y="470" width="36" height="104" rx="18" fill="#D49B54" />
      <ellipse cx="690" cy="572" rx="24" ry="9" fill="#F0C98B" />
      <ellipse cx="738" cy="572" rx="24" ry="9" fill="#F0C98B" />
      <path d="M654 250C638 318 634 380 640 434H774C780 372 772 310 754 250Z" fill="url(#hs-fur)" />
      <path d="M700 300c30 6 52 50 52 120l-26 8c0-52-8-96-26-128z" fill="#F0C98B" opacity="0.7" />
      <path d="M648 300q48 26 106 0" stroke="#A2532E" strokeWidth="14" fill="none" strokeLinecap="round" />
      <circle cx="702" cy="320" r="10" fill="#C9A26A" />
      <circle cx="702" cy="320" r="4" fill="#A8834F" />
      <ellipse cx="706" cy="232" rx="74" ry="70" fill="url(#hs-fur)" />
      <path d="M640 196c-30 6-42 66-22 112 22 10 40-8 42-40z" fill="#B87A36" />
      <path d="M774 200c24 10 30 60 16 98-18 6-30-10-30-34z" fill="#B87A36" />
      <ellipse cx="712" cy="270" rx="44" ry="32" fill="#F3D2A0" />
      <ellipse cx="712" cy="252" rx="16" ry="11" fill="#2B211C" />
      <ellipse cx="707" cy="248" rx="5" ry="3" fill="#6A5A50" />
      <path d="M690 278q22 18 44 0" stroke="#2B211C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M700 284q12 22 26 0z" fill="#E0756C" />
      <g className="hs-blink"><circle cx="682" cy="214" r="8" fill="#2B211C" /><circle cx="685" cy="211" r="2.6" fill="#fff" />
      <circle cx="740" cy="214" r="8" fill="#2B211C" /><circle cx="743" cy="211" r="2.6" fill="#fff" /></g>
      <path d="M668 196q14-8 26 0M728 196q14-8 26 0" stroke="#A86F33" strokeWidth="3" fill="none" strokeLinecap="round" />
      {xmas && <SantaHat x1={644} x2={770} y={176} tipX={818} tipY={118} />}
      </g>
      <g transform="translate(-290 0)">
      {/* ginger tabby cat */}
      <ellipse cx="858" cy="578" rx="80" ry="12" fill="#8C7356" opacity="0.28" />
      <g className="hs-cat-tail"><path d="M906 566c40-4 50-44 26-66" stroke="#D07B36" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M922 548l12-6M930 530l13-2" stroke="#9F5320" strokeWidth="4" strokeLinecap="round" /></g>
      <ellipse cx="856" cy="520" rx="62" ry="56" fill="url(#hs-cat)" />
      <path d="M884 476c10 10 14 22 14 34M896 492c6 8 8 18 8 28M870 470c8 12 10 24 10 36" stroke="#A9561F" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="840" cy="540" rx="34" ry="38" fill="#F6E2C8" />
      <rect x="822" y="540" width="24" height="36" rx="12" fill="#F2DCC0" />
      <rect x="852" y="540" width="24" height="36" rx="12" fill="#E8C9A6" />
      <path d="M800 420l-6-40 32 20zM890 420l8-40-32 20z" fill="#D07B36" />
      <path d="M804 412l-2-20 15 10zM886 412l3-20-15 10z" fill="#F1B79A" />
      <ellipse cx="845" cy="440" rx="50" ry="44" fill="url(#hs-cat)" />
      <path d="M833 402l3 14M845 400v15M857 402l-3 14M802 440h12M876 440h12M804 452h10M878 452h10" stroke="#A9561F" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="845" cy="458" rx="30" ry="20" fill="#F6E2C8" />
      <g className="hs-blink hs-blink-late"><ellipse cx="826" cy="436" rx="7" ry="8" fill="#9DB45A" /><ellipse cx="826" cy="437" rx="2.4" ry="6" fill="#2B211C" />
      <ellipse cx="864" cy="436" rx="7" ry="8" fill="#9DB45A" /><ellipse cx="864" cy="437" rx="2.4" ry="6" fill="#2B211C" /></g>
      <path d="M840 452l5 5 5-5z" fill="#D98C8C" />
      <path d="M818 458h-26M818 464h-24M872 458h26M872 464h24" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      {xmas && <SantaHat x1={804} x2={884} y={404} tipX={916} tipY={360} />}
      </g>
    </svg>
  );
}
