import DayInfo from '../components/DayInfo.jsx';
import { useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Celebration from '../components/Celebration.jsx';
import { Spinner as Loading } from './AccountLayout.jsx';
import { supabase } from '../lib/supabase.js';
import { dayLabel, hhmmLabel, TIME_SLOTS, todayIn } from '../utils/booking.js';
import { peso } from '../utils/format.js';

export default function AccountBook() {
  const { clinic, customerId } = useOutletContext();
  const [params] = useSearchParams();
  const [pets, setPets] = useState(null);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({ pet: params.get('pet') ?? '', type: '', date: '', time: '', notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [party, setParty] = useState(false);
  const today = todayIn();
  const last = todayIn('Asia/Manila', 90);

  useEffect(() => {
    Promise.all([
      supabase.from('pets').select('id, name, species').eq('customer_id', customerId).eq('is_active', true).order('name'),
      supabase.from('appointment_types').select('id, name, description, duration_minutes, price, is_online').eq('clinic_id', clinic.id).eq('is_active', true).eq('online_booking', true).order('position'),
    ]).then(([p, t]) => {
      setPets(p.data ?? []);
      setTypes(t.data ?? []);
      const wanted = (params.get('service') || '').toLowerCase();
      const match = wanted && (t.data ?? []).find((x) => x.name.toLowerCase() === wanted || x.name.toLowerCase().includes(wanted) || wanted.includes(x.name.toLowerCase()));
      setForm((f) => ({ ...f, pet: f.pet || (p.data?.length === 1 ? p.data[0].id : ''), type: f.type || match?.id || t.data?.[0]?.id || '' }));
    });
  }, [customerId, clinic.id, params]);

  if (!pets) return <Loading />;
  if (pets.length === 0) {
    return (
      <div className="op-page">
        <h1 className="op-title">Book a visit</h1>
        <Link to={`/account/pets`} className="op-empty">Add your pet first, then come back to book.</Link>
      </div>
    );
  }

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setError(''); };

  async function submit(e) {
    e.preventDefault();
    if (!form.pet) { setError('Choose which pet is coming.'); return; }
    if (!form.type) { setError('Choose a service.'); return; }
    if (!form.date) { setError('Choose a preferred date.'); return; }
    if (!form.time) { setError('Choose a preferred time.'); return; }
    setBusy(true); setError('');
    const { error: err } = await supabase.rpc('request_appointment', {
      p_clinic_id: clinic.id, p_pet_id: form.pet, p_type_id: form.type, p_date: form.date, p_time: form.time,
      p_notes: form.notes.trim() || null,
    });
    setBusy(false);
    if (err) { setError(err.message); return; }
    setSent({ ...form });
    setParty(true);
  }

  if (sent) {
    const pet = pets.find((p) => p.id === sent.pet);
    const type = types.find((t) => t.id === sent.type);
    return (
      <div className="op-page">
        <section className="op-card op-sent" role="status">
          <span className="op-sent-icon"><Icon name="check" size={28} /></span>
          <h1>Request sent</h1>
          <p>{clinic.name} will confirm <strong>{pet?.name}</strong>’s {type?.name.toLowerCase()} for <strong>{dayLabel(sent.date)}, {hhmmLabel(sent.time)}</strong>, or suggest another time. You’ll see the update in your account.</p>
          <div className="op-actions">
            <Link className="op-btn" to={`/account/appointments`}>See my appointments</Link>
            <button type="button" className="op-btn op-btn-light" onClick={() => { setSent(null); setForm({ ...form, date: '', time: '', notes: '' }); }}>Book another</button>
          </div>
        </section>
        {party && (
          <Celebration
            title="Yay! Request sent 🐾" species={pet?.species} count={50} waves={2}
            onClose={() => setParty(false)}
            actions={<Link className="op-btn" to="/account/appointments">See my appointments</Link>}
          >
            <p>{clinic.name} will confirm <strong>{pet?.name}</strong>’s {type?.name.toLowerCase()} for <strong>{dayLabel(sent.date)}, {hhmmLabel(sent.time)}</strong>. You’ll get a notification when it’s confirmed.</p>
          </Celebration>
        )}
      </div>
    );
  }

  return (
    <div className="op-page">
      <h1 className="op-title">Book a visit</h1>
      {clinic.booking_note && <p className="op-note">{clinic.booking_note}</p>}
      <form className="op-card form" onSubmit={submit} noValidate>
        <fieldset className="op-fieldset">
          <legend>Which pet?</legend>
          <div className="op-choices">
            {pets.map((p) => (
              <label key={p.id} className={`op-choice${form.pet === p.id ? ' on' : ''}`}>
                <input type="radio" name="pet" value={p.id} checked={form.pet === p.id} onChange={set('pet')} />
                <span className="op-pet-badge sm" aria-hidden="true">{p.name.slice(0, 1)}</span>{p.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="op-fieldset">
          <legend>What for?</legend>
          <div className="op-services">
            {types.map((t) => (
              <label key={t.id} className={`op-service${form.type === t.id ? ' on' : ''}`}>
                <input type="radio" name="type" value={t.id} checked={form.type === t.id} onChange={set('type')} />
                <strong>{t.name}</strong>
                <small>{t.duration_minutes} min{t.price != null ? ` · from ${peso(t.price)}` : ''}</small>
                {t.is_online && <span className="op-online-tag">Video call · from home</span>}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field-row">
          <label className="field"><span>Preferred date</span><input type="date" min={today} max={last} value={form.date} onChange={set('date')} /><DayInfo date={form.date} /></label>
          <label className="field"><span>Preferred time</span>
            <select value={form.time} onChange={set('time')}>
              <option value="">Choose a time</option>
              {TIME_SLOTS.map((t) => <option key={t} value={t}>{hhmmLabel(t)}</option>)}
            </select>
          </label>
        </div>
        <label className="field"><span>Anything the vet should know? <em>(optional)</em></span>
          <textarea rows={3} value={form.notes} onChange={set('notes')} placeholder="Symptoms, medicines, or if your pet is nervous" maxLength={1000} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="op-btn" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
        <p className="op-muted small">The clinic confirms the exact time, usually within the day.</p>
      </form>
    </div>
  );
}
