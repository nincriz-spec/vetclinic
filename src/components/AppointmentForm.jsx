import DayInfo from './DayInfo.jsx';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { clinic, site } from '../content/clinic.js';
import { formatTime, hoursFor } from '../utils/hours.js';
import Icon from './Icon.jsx';
import { sendBookingRequest } from '../utils/vetflow.js';

const SPECIES = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'];

function localIso(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseIso(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Half-hour slots between opening and 30 minutes before closing.
function slotsFor(dateStr) {
  if (!dateStr) return [];
  const h = hoursFor(parseIso(dateStr).getDay());
  if (!h?.open) return [];
  const [oh, om] = h.open.split(':').map(Number);
  const [ch, cm] = h.close.split(':').map(Number);
  const out = [];
  for (let t = oh * 60 + om; t <= ch * 60 + cm - 30; t += 30) {
    out.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  }
  return out;
}

const empty = {
  ownerName: '', phone: '', email: '', petName: '', species: 'Dog', breed: '',
  reason: '', date: '', time: '', returning: 'new', notes: '', consent: false, website: '',
};

export default function AppointmentForm() {
  const tomorrow = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + 1); return localIso(d); }, []);
  const lastDay = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + 60); return localIso(d); }, []);
  const reasons = clinic.services.filter((s) => s.bookable).map((s) => s.name);
  // Choices made in the home page's booking bar arrive in the address: ?species=Cat&reason=Grooming&date=…
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => {
    const species = params.get('species');
    const reason = params.get('reason');
    const date = params.get('date');
    return {
      ...empty,
      species: SPECIES.includes(species) ? species : empty.species,
      reason: reasons.includes(reason) ? reason : reasons[0] ?? '',
      date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= tomorrow ? date : '',
    };
  });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState('');

  const slots = slotsFor(form.date);
  const closedThatDay = form.date && slots.length === 0;

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value, ...(key === 'date' ? { time: '' } : {}) }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function validate() {
    const e = {};
    if (form.ownerName.trim().length < 2) e.ownerName = 'Enter your full name.';
    if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a mobile number we can reach you on.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Check the email address.';
    if (!form.petName.trim()) e.petName = 'Enter your pet’s name.';
    if (!form.date) e.date = 'Choose a preferred date.';
    else if (form.date < tomorrow) e.date = 'Choose a date from tomorrow onward.';
    else if (closedThatDay) e.date = 'The clinic is closed that day. Choose another date.';
    if (form.date && !closedThatDay && !form.time) e.time = 'Choose a preferred time.';
    if (!form.consent) e.consent = 'Please agree so we can use your details to arrange the visit.';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    if (busy) return;
    if (form.website) return; // spam trap: real visitors never fill this hidden field
    const e = validate();
    setErrors(e);
    setSendError('');
    if (Object.keys(e).length) {
      document.getElementById(`ap-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    // 'vetflow': goes to the clinic's appointments inbox. 'display' (demo): nothing is sent.
    if (site.formMode === 'vetflow') {
      setBusy(true);
      try {
        await sendBookingRequest(form);
      } catch (err) {
        setBusy(false);
        setSendError(err.message);
        return;
      }
      setBusy(false);
    }
    if (site.formMode === 'message') {
      // Website only: open WhatsApp (or the email app) with the request written out for the clinic.
      const when = parseIso(form.date).toLocaleDateString('en-PH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const text = [
        `Appointment request – ${clinic.name}`,
        `Pet: ${form.petName.trim()} (${[form.species, form.breed.trim()].filter(Boolean).join(', ')})`,
        `Service: ${form.reason}`,
        `Preferred: ${when}, ${formatTime(form.time)}`,
        `Owner: ${form.ownerName.trim()}`,
        `Mobile: ${form.phone.trim()}${form.email.trim() ? ` · Email: ${form.email.trim()}` : ''}`,
        `${form.returning === 'returning' ? 'Returning client' : 'New client'}`,
        form.notes.trim() && `Notes: ${form.notes.trim()}`,
      ].filter(Boolean).join('\n');
      const useWhatsApp = clinic.bookingChannel !== 'email' && clinic.whatsapp;
      const url = useWhatsApp
        ? `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(text)}`
        : `mailto:${clinic.email}?subject=${encodeURIComponent(`Appointment request: ${form.petName.trim()}`)}&body=${encodeURIComponent(text)}`;
      if (useWhatsApp) window.open(url, '_blank', 'noopener'); else window.location.href = url;
      setSent({ ...form, via: useWhatsApp ? 'whatsapp' : 'email', url });
      return;
    }
    setSent({ ...form });
  }

  if (sent) {
    const when = parseIso(sent.date).toLocaleDateString('en-PH', { weekday: 'long', day: 'numeric', month: 'long' });
    return (
      <div className="form-card done" role="status">
        <span className="done-icon"><Icon name="check" size={28} /></span>
        <h2>Request received</h2>
        <p>
          Thank you, {sent.ownerName.split(' ')[0]}. {clinic.shortName}’s front desk will confirm <strong>{sent.petName}</strong>’s{' '}
          {sent.reason.toLowerCase()} for <strong>{when}, {formatTime(sent.time)}</strong> by text or call on {sent.phone}.
        </p>
        {sent.via && (
          <p className="muted small">
            {sent.via === 'whatsapp' ? 'WhatsApp opened with your request. Press send there to reach the clinic.' : 'Your email app opened with your request. Press send there to reach the clinic.'}{' '}
            Didn’t open? <a className="text-link" href={sent.url} target={sent.via === 'whatsapp' ? '_blank' : undefined} rel="noopener noreferrer">Try again</a> or call {clinic.phone}.
          </p>
        )}
        {site.formMode === 'vetflow' && (
          <p className="muted small">Want to follow your bookings and your pet’s records online? <Link className="text-link" to="/register">Create a free account</Link>.</p>
        )}
        {site.demo && site.formMode === 'display' && (
          <p className="demo-note">This is a demo website, so the request was not sent. On a clinic’s live website it goes straight to the front desk in VETFLOW.</p>
        )}
        <div className="row-actions">
          <button type="button" className="btn btn-outline" onClick={() => { setSent(null); setForm({ ...empty, reason: reasons[0] ?? '' }); }}>Send another request</button>
          <Link className="btn btn-primary" to="/">Back to home</Link>
        </div>
      </div>
    );
  }

  const field = (key) => ({
    id: `ap-${key}`,
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `ap-${key}-err` : undefined,
  });
  const err = (key) => errors[key] && <span className="field-err" id={`ap-${key}-err`}>{errors[key]}</span>;

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <fieldset>
        <legend>Your details</legend>
        <div className="grid-2">
          <label className="field"><span>Full name</span><input {...field('ownerName')} autoComplete="name" value={form.ownerName} onChange={set('ownerName')} />{err('ownerName')}</label>
          <label className="field"><span>Mobile number</span><input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0917 000 0000" value={form.phone} onChange={set('phone')} />{err('phone')}</label>
          <label className="field"><span>Email <em>(optional)</em></span><input {...field('email')} type="email" autoComplete="email" value={form.email} onChange={set('email')} />{err('email')}</label>
          <fieldset className="field radios">
            <legend>Have you visited us before?</legend>
            <label><input type="radio" name="returning" value="new" checked={form.returning === 'new'} onChange={set('returning')} /> First visit</label>
            <label><input type="radio" name="returning" value="returning" checked={form.returning === 'returning'} onChange={set('returning')} /> Returning client</label>
          </fieldset>
        </div>
      </fieldset>

      <fieldset>
        <legend>Your pet</legend>
        <div className="grid-3">
          <label className="field"><span>Pet’s name</span><input {...field('petName')} value={form.petName} onChange={set('petName')} />{err('petName')}</label>
          <label className="field"><span>Species</span>
            <select id="ap-species" value={form.species} onChange={set('species')}>{SPECIES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="field"><span>Breed <em>(optional)</em></span><input id="ap-breed" value={form.breed} onChange={set('breed')} /></label>
        </div>
      </fieldset>

      <fieldset>
        <legend>The visit</legend>
        <label className="field"><span>Reason for visit</span>
          <select id="ap-reason" value={form.reason} onChange={set('reason')}>{reasons.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <div className="grid-2">
          <label className="field"><span>Preferred date</span><input {...field('date')} type="date" min={tomorrow} max={lastDay} value={form.date} onChange={set('date')} />{err('date')}<DayInfo date={form.date} /></label>
          <label className="field"><span>Preferred time</span>
            <select {...field('time')} value={form.time} onChange={set('time')} disabled={!form.date || closedThatDay}>
              <option value="">{!form.date ? 'Choose a date first' : closedThatDay ? 'Closed that day' : 'Choose a time'}</option>
              {slots.map((t) => <option key={t} value={t}>{formatTime(t)}</option>)}
            </select>
            {err('time')}
          </label>
        </div>
        <label className="field"><span>Anything the vet should know? <em>(optional)</em></span>
          <textarea id="ap-notes" rows={3} placeholder="Symptoms, medicines, or if your pet is nervous" value={form.notes} onChange={set('notes')} />
        </label>
      </fieldset>

      <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>

      <label className="check">
        <input {...field('consent')} type="checkbox" checked={form.consent} onChange={set('consent')} />
        <span>I agree that {clinic.name} may use these details to arrange my pet’s visit, as described in the <Link to="/privacy">privacy policy</Link>.</span>
      </label>
      {err('consent')}

      {sendError && <p className="field-err send-err" role="alert">{sendError}</p>}
      <div className="form-foot">
        <button className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? 'Sending…' : site.formMode === 'message' ? (clinic.bookingChannel !== 'email' && clinic.whatsapp ? 'Send request on WhatsApp' : 'Send request by email') : 'Send request'}
        </button>
        <span className="muted small">The front desk confirms your time, usually within the day.</span>
      </div>
    </form>
  );
}
