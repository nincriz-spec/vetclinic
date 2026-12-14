import { useEffect, useState } from 'react';
import { clinicCalendar } from '../utils/vetflow.js';

let cache = null;
const hm = (t) => { const [h, m] = t.split(':').map(Number); const s = h % 12 || 12; return `${s}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h >= 12 ? 'PM' : 'AM'}`; };

/** Under a date field: closed days, and which vets are in that day. */
export default function DayInfo({ date }) {
  const [cal, setCal] = useState(cache);
  useEffect(() => { if (!cache) clinicCalendar().then((c) => { cache = c; setCal(c); }); }, []);
  if (!cal || !date) return null;
  const closed = (cal.closures ?? []).find((c) => c.day === date);
  if (closed) return <p className="day-info day-closed" role="alert">The clinic is closed on this day{closed.note ? ` (${closed.note})` : ''}. Please pick another day.</p>;
  const wd = new Date(`${date}T00:00:00Z`).getUTCDay();
  const vets = (cal.schedule ?? []).filter((s) => s.weekday === wd);
  if (!(cal.schedule ?? []).length) return null;
  if (!vets.length) return <p className="day-info day-closed">No vet is scheduled on this day. Please pick another day.</p>;
  return <p className="day-info">In that day: {vets.map((v) => `${v.vet} (${hm(v.start)}–${hm(v.end)})`).join(', ')}</p>;
}

/** Upcoming closures as a short banner, e.g. "Closed Dec 25, back Dec 26". */
export function ClosureBanner() {
  const [cal, setCal] = useState(cache);
  useEffect(() => { if (!cache) clinicCalendar().then((c) => { cache = c; setCal(c); }); }, []);
  const next = (cal?.closures ?? []).filter((c) => new Date(`${c.day}T00:00:00Z`) - new Date() < 21 * 864e5);
  if (!next.length) return null;
  const f = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return <p className="closure-banner">🗓️ Closed {next.map((c) => `${f(c.day)}${c.note ? ` (${c.note})` : ''}`).join(', ')}.</p>;
}
