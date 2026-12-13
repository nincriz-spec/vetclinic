/**
 * Loading indicator: a hamster running in its wheel.
 * label is read by screen readers and shown under the wheel.
 */
export default function HamsterLoader({ label = 'Loading…' }) {
  return (
    <div className="hamster-load" role="status" aria-live="polite">
      <div className="hamster-wheel" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="hamster-rim">
          <circle cx="60" cy="60" r="54" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="60" y1="60" x2="60" y2="8" transform={`rotate(${i * 30} 60 60)`} />
          ))}
        </svg>
        <svg viewBox="0 0 120 120" className="hamster-runner">
          <g className="hamster-body-g">
            <ellipse className="hamster-body" cx="60" cy="94" rx="16" ry="11" />
            <ellipse className="hamster-belly" cx="62" cy="98" rx="9" ry="6" />
            <circle className="hamster-body" cx="74" cy="88" r="8.5" />
            <ellipse className="hamster-ear" cx="71" cy="80" rx="3.2" ry="3.6" />
            <circle className="hamster-cheek" cx="78" cy="91" r="3" />
            <circle className="hamster-eye" cx="77" cy="86" r="1.6" />
            <circle className="hamster-nose" cx="82.5" cy="89" r="1.2" />
            <g className="hamster-legs">
              <rect className="hl1" x="50" y="100" width="4" height="7" rx="2" />
              <rect className="hl2" x="56" y="100" width="4" height="7" rx="2" />
              <rect className="hl3" x="64" y="100" width="4" height="7" rx="2" />
              <rect className="hl4" x="70" y="100" width="4" height="7" rx="2" />
            </g>
            <path className="hamster-tail" d="M45 92c-3 0-4 2-3 3" />
          </g>
        </svg>
      </div>
      <p>{label}</p>
    </div>
  );
}
