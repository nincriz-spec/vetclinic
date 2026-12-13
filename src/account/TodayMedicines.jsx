import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { doseTimeLabel, dosesForDay, nowHHMM } from '../utils/health.js';
import Icon from '../components/Icon.jsx';
import { FoodBowl } from '../components/Delights.jsx';

/**
 * Pet owner's medicine reminder list for today: tick each dose as given.
 * Doses more than 30 minutes past are shown as late.
 */
export default function TodayMedicines({ meds, doses, today, slug, showPet = true, onChange }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const list = dosesForDay(meds, doses, today, nowHHMM());
  if (list.length === 0) return null;
  const left = list.filter((d) => !d.given).length;

  async function toggle(d) {
    const key = `${d.med.id}|${d.time}`;
    setBusy(key); setError('');
    const { error: err } = await supabase.rpc('mark_dose', { p_medication_id: d.med.id, p_date: today, p_time: d.time, p_given: !d.given });
    setBusy('');
    if (err) setError(err.message); else onChange?.();
  }

  return (
    <section className="op-section">
      <div className="op-section-head">
        <h2>Today’s medicines {left > 0 && <span className="op-count">{left}</span>}</h2>
        {left === 0 && <span className="op-pill good">All given</span>}
      </div>
      <ul className="op-doses">
        {list.map((d) => {
          const key = `${d.med.id}|${d.time}`;
          return (
            <li key={key} className={`op-dose${d.given ? ' given' : ''}${d.late ? ' late' : ''}${d.due ? ' due' : ''}`}>
              <span className="op-dose-time">{doseTimeLabel(d.time)}</span>
              <div className="op-dose-main">
                <span><strong>{d.med.name}</strong> · {d.med.dose}</span>
                <small>
                  {showPet && d.med.pets?.name && <><Link to={`/account/pets/${d.med.pet_id}`}>{d.med.pets.name}</Link>{d.med.instructions ? ' · ' : ''}</>}
                  {d.med.instructions}
                </small>
                {d.late && <span className="op-dose-flag">Late</span>}
                {d.due && <span className="op-dose-flag due">Due now</span>}
              </div>
              <button type="button" className={`op-tick${d.given ? ' on' : ''}`} disabled={busy === key} onClick={() => toggle(d)}
                aria-pressed={d.given} aria-label={`${d.given ? 'Undo' : 'Mark as given'}: ${d.med.name} at ${doseTimeLabel(d.time)}`}>
                {d.given ? <><Icon name="check" size={18} />Given</> : 'Mark given'}
              </button>
            </li>
          );
        })}
      </ul>
      {left === 0 && <FoodBowl />}
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  );
}
