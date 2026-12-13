import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Spinner as Loading } from './AccountLayout.jsx';
import { SleepingPet } from '../components/Delights.jsx';
import Modal from '../components/Modal.jsx';
import { supabase } from '../lib/supabase.js';
import { APPT_STATUS, dateIn, dayLabel, hhmmLabel, timeLabel } from '../utils/booking.js';

const TONE = { requested: 'warn', confirmed: 'good', completed: 'neutral', declined: 'bad', cancelled: 'muted', no_show: 'bad' };

export default function AccountAppointments() {
  const { clinic, customerId } = useOutletContext();
  const [rows, setRows] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('appointments')
      .select('id, status, start_at, requested_date, requested_time, owner_notes, clinic_message, created_at, video_link, pets(name), appointment_types(name, is_online), vet:profiles(full_name)')
      .eq('customer_id', customerId).order('created_at', { ascending: false }).limit(100);
    setRows(data ?? []);
  }, [customerId]);
  useEffect(() => { load(); }, [load]);

  if (!rows) return <Loading />;
  const now = new Date();
  const upcoming = rows.filter((a) => ['requested', 'confirmed'].includes(a.status) && (!a.start_at || new Date(a.start_at) > now))
    .sort((a, b) => (a.start_at ?? a.requested_date ?? '').localeCompare(b.start_at ?? b.requested_date ?? ''));
  const past = rows.filter((a) => !upcoming.includes(a));

  async function cancel(e) {
    e.preventDefault();
    setError('');
    const { error: err } = await supabase.rpc('cancel_my_appointment', { p_appointment_id: cancelling.id, p_reason: reason.trim() || null });
    if (err) { setError(err.message); return; }
    setCancelling(null); setReason(''); setNotice('Appointment cancelled. The clinic can see this.');
    load();
  }

  const Item = ({ a, canCancel }) => (
    <li className="op-appt">
      <div className="op-appt-when">
        {a.start_at
          ? <><strong>{dayLabel(dateIn(a.start_at))}</strong><span>{timeLabel(a.start_at)}</span></>
          : <><strong>{dayLabel(a.requested_date)}</strong><span>{a.requested_time ? `asked ${hhmmLabel(a.requested_time)}` : 'any time'}</span></>}
      </div>
      <div className="op-appt-main">
        <div><strong>{a.pets?.name}</strong> · {a.appointment_types?.name ?? 'Visit'} <span className={`op-pill ${TONE[a.status]}`}>{a.status === 'requested' ? 'Waiting for clinic' : APPT_STATUS[a.status]}</span></div>
        {a.vet?.full_name && <small>With {a.vet.full_name}</small>}
        {a.clinic_message && <p className="op-msg">{clinic.name}: “{a.clinic_message}”</p>}
        <VideoJoin a={a} />
      </div>
      {canCancel && <button type="button" className="op-link" onClick={() => { setCancelling(a); setError(''); }}>Cancel</button>}
    </li>
  );

  return (
    <div className="op-page">
      <div className="op-section-head">
        <h1 className="op-title">Appointments</h1>
        <Link className="op-btn op-btn-sm" to={`/account/book`}>Book a visit</Link>
      </div>
      {notice && <p className="form-success" role="status">{notice}</p>}

      <section className="op-section">
        <h2>Upcoming</h2>
        {upcoming.length === 0 ? <SleepingPet title="No appointments yet" action={<Link className="op-btn op-btn-sm" to="/account/book">Book a visit</Link>}>Your pets are napping. Book their next visit when you’re ready.</SleepingPet>
          : <ul className="op-appts">{upcoming.map((a) => <Item key={a.id} a={a} canCancel />)}</ul>}
      </section>

      {past.length > 0 && (
        <section className="op-section">
          <h2>Past and closed</h2>
          <ul className="op-appts">{past.map((a) => <Item key={a.id} a={a} />)}</ul>
        </section>
      )}

      {cancelling && (
        <Modal title={`Cancel ${cancelling.pets?.name}’s appointment?`} onClose={() => setCancelling(null)}>
          <form className="form" onSubmit={cancel}>
            <label className="field"><span>Reason <em>(optional)</em></span><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Feeling better, schedule conflict…" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="actions end">
              <button type="button" className="btn" onClick={() => setCancelling(null)}>Keep it</button>
              <button className="btn btn-danger">Cancel appointment</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/** Online consultations: the clinic's video call link, or a note that it is coming. */
export function VideoJoin({ a }) {
  if (!a.appointment_types?.is_online && !a.video_link) return null;
  if (!['requested', 'confirmed'].includes(a.status)) return null;
  if (a.status === 'confirmed' && a.video_link) {
    return (
      <a className="video-join" href={a.video_link} target="_blank" rel="noopener noreferrer">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3z" /></svg>
        Join video call
      </a>
    );
  }
  return <small className="video-wait">Online consultation · the clinic will add the video call link here.</small>;
}
