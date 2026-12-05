import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clinic } from '../content/clinic.js';
import Icon from './Icon.jsx';

const SPECIES = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'];

/** Quick booking bar on the home hero. Opens the full form with these choices filled in. */
export default function BookingBar() {
  const navigate = useNavigate();
  const reasons = clinic.services.filter((s) => s.bookable).map((s) => s.name);
  const tomorrow = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() + 1);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }, []);
  const [pick, setPick] = useState({ species: 'Dog', reason: reasons[0] ?? '', date: '' });

  function go(e) {
    e.preventDefault();
    const q = new URLSearchParams({ species: pick.species, reason: pick.reason, ...(pick.date ? { date: pick.date } : {}) });
    navigate(`/appointment?${q}`);
  }

  return (
    <form className="booking-bar passport" onSubmit={go} aria-label="Quick booking">
      <div className="passport-head"><span>Pet passport</span><span className="muted">Request a visit in seconds</span></div>
      <label className="bb-field">
        <Icon name="paw" size={20} />
        <span className="bb-text"><span className="bb-label">Pet type</span>
          <select value={pick.species} onChange={(e) => setPick({ ...pick, species: e.target.value })}>
            {SPECIES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </span>
      </label>
      <label className="bb-field">
        <Icon name="heart" size={20} />
        <span className="bb-text"><span className="bb-label">Service</span>
          <select value={pick.reason} onChange={(e) => setPick({ ...pick, reason: e.target.value })}>
            {reasons.map((r) => <option key={r}>{r}</option>)}
          </select>
        </span>
      </label>
      <label className="bb-field">
        <Icon name="calendar" size={20} />
        <span className="bb-text"><span className="bb-label">Preferred date</span>
          <input type="date" min={tomorrow} value={pick.date} onChange={(e) => setPick({ ...pick, date: e.target.value })} />
        </span>
      </label>
      <button className="btn btn-primary bb-submit">Check availability <Icon name="search" size={18} /></button>
    </form>
  );
}
