import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Spinner as Loading } from './AccountLayout.jsx';
import NotificationsCard from './NotificationsCard.jsx';
import TodayMedicines from './TodayMedicines.jsx';
import { useAuth } from './AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import { ageLabel, APPT_STATUS, dayLabel, hhmmLabel, SPECIES_LABEL, todayIn, whenLabel } from '../utils/booking.js';
import { greeting, peso } from '../utils/format.js';

export default function AccountHome() {
  const { clinic, customerId } = useOutletContext();
  const { profile } = useAuth();
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    const today = todayIn();
    const [p, a, n, m, d, inv, vx, fu] = await Promise.all([
      supabase.from('pets').select('*').eq('customer_id', customerId).eq('is_active', true).order('name'),
      supabase.from('appointments').select('id, pet_id, status, start_at, requested_date, requested_time, clinic_message, pets(name), appointment_types(name), vet:profiles(full_name)')
        .eq('customer_id', customerId).in('status', ['requested', 'confirmed']).order('start_at', { ascending: true, nullsFirst: false }),
      supabase.from('notifications').select('*').eq('clinic_id', clinic.id).order('created_at', { ascending: false }).limit(8),
      supabase.from('pet_medications').select('*, pets!inner(name, customer_id)').eq('pets.customer_id', customerId).eq('is_active', true),
      supabase.from('medication_doses').select('medication_id, dose_date, dose_time').eq('clinic_id', clinic.id).eq('dose_date', today),
      supabase.from('clinic_invoice_balances').select('id, balance').eq('customer_id', customerId).in('payment_status', ['unpaid', 'partial', 'overdue']),
      supabase.from('vaccinations').select('id, vaccine, given_on, next_due, pet_id, pets!inner(name, customer_id)').eq('pets.customer_id', customerId).not('next_due', 'is', null),
      supabase.from('consultations').select('id, follow_up_date, follow_up_note, reason, pet_id, pets!inner(name, customer_id)')
        .eq('pets.customer_id', customerId).eq('status', 'final').not('follow_up_date', 'is', null),
    ]);
    const vax = vx.data ?? [];
    const latest = vax.filter((v) => !vax.some((w) => w.pet_id === v.pet_id && w.vaccine === v.vaccine && w.given_on > v.given_on));
    const soon = new Date(`${today}T00:00:00Z`); soon.setUTCDate(soon.getUTCDate() + 30);
    const soonIso = soon.toISOString().slice(0, 10);
    const monthAgo = new Date(`${today}T00:00:00Z`); monthAgo.setUTCDate(monthAgo.getUTCDate() - 60);
    const booked = new Set((a.data ?? []).filter((x) => ['requested', 'confirmed'].includes(x.status)).map((x) => x.pet_id));
    const due = [
      ...latest.filter((v) => v.next_due <= soonIso).map((v) => ({ id: v.id, pet_id: v.pet_id, pet: v.pets.name, what: v.vaccine, date: v.next_due })),
      ...(fu.data ?? []).filter((c) => c.follow_up_date <= soonIso && c.follow_up_date >= monthAgo.toISOString().slice(0, 10) && !booked.has(c.pet_id))
        .map((c) => ({ id: c.id, pet_id: c.pet_id, pet: c.pets.name, what: `Follow-up visit${c.follow_up_note ? `: ${c.follow_up_note}` : ''}`, date: c.follow_up_date })),
    ].sort((x, y) => x.date.localeCompare(y.date));
    setData({ today, due, owed: (inv.data ?? []).reduce((t, r) => t + Number(r.balance), 0), owedCount: (inv.data ?? []).length, meds: m.data ?? [], doses: d.data ?? [], pets: p.data ?? [], upcoming: (a.data ?? []).filter((x) => !x.start_at || new Date(x.start_at) > new Date()), notes: n.data ?? [] });
  }, [customerId, clinic.id]);

  useEffect(() => { load(); }, [load]);
  // Refresh when a new update arrives from the clinic.
  useEffect(() => {
    window.addEventListener('vetflow:notification', load);
    return () => window.removeEventListener('vetflow:notification', load);
  }, [load]);

  async function markRead() {
    const ids = data.notes.filter((n) => !n.read_at).map((n) => n.id);
    if (ids.length) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids);
    load();
  }

  if (!data) return <Loading />;
  const next = data.upcoming.find((a) => a.status === 'confirmed');
  const unread = data.notes.filter((n) => !n.read_at).length;
  const firstName = profile?.full_name?.split(' ')[0];

  return (
    <div className="op-page">
      <h1 className="op-title">{greeting()}{firstName ? `, ${firstName}` : ''}</h1>

      <NotificationsCard />

      {next ? (
        <section className="op-hero-card">
          <span className="op-kicker">Next visit</span>
          <strong>{whenLabel(next.start_at)}</strong>
          <span>{next.pets?.name} · {next.appointment_types?.name ?? 'Visit'}{next.vet?.full_name ? ` · ${next.vet.full_name}` : ''}</span>
          {next.clinic_message && <em>“{next.clinic_message}”</em>}
        </section>
      ) : (
        <Link to={`/account/book`} className="op-hero-card op-hero-cta">
          <span className="op-kicker">No visit booked</span>
          <strong>Request an appointment</strong>
          <span>Choose your pet, the service and a time that suits you.</span>
        </Link>
      )}

      {data.owed > 0 && (
        <Link to="/account/invoices" className="op-row op-owed">
          <div><strong>Balance to pay: {peso(data.owed)}</strong><small>{data.owedCount} open invoice{data.owedCount === 1 ? '' : 's'}</small></div>
          <span className="op-link">View invoices ›</span>
        </Link>
      )}

      {data.due.length > 0 && (
        <section className="op-section">
          <h2>Coming up for your pets</h2>
          {data.due.map((v) => (
            <Link key={v.id} to={`/account/book?pet=${v.pet_id}`} className="op-row">
              <div><strong>{v.pet}</strong> · {v.what}<small>{v.date < data.today ? 'Overdue since' : 'Due'} {dayLabel(v.date)}</small></div>
              <span className={`op-pill ${v.date < data.today ? 'bad' : 'warn'}`}>Book</span>
            </Link>
          ))}
        </section>
      )}

      <TodayMedicines meds={data.meds} doses={data.doses} today={data.today} slug={clinic.slug} onChange={load} />

      {data.upcoming.some((a) => a.status === 'requested') && (
        <section className="op-section">
          <h2>Waiting for the clinic</h2>
          {data.upcoming.filter((a) => a.status === 'requested').map((a) => (
            <div key={a.id} className="op-row">
              <div><strong>{a.pets?.name}</strong> · {a.appointment_types?.name ?? 'Visit'}<small>{dayLabel(a.requested_date)}{a.requested_time ? `, ${hhmmLabel(a.requested_time)}` : ''}</small></div>
              <span className="op-pill warn">{APPT_STATUS.requested}</span>
            </div>
          ))}
        </section>
      )}

      <section className="op-section">
        <div className="op-section-head"><h2>My pets</h2><Link to={`/account/pets`}>{data.pets.length ? 'Manage' : 'Add a pet'}</Link></div>
        {data.pets.length === 0 ? (
          <Link to={`/account/pets`} className="op-empty">Add your first pet so you can book a visit.</Link>
        ) : (
          <div className="op-pets">
            {data.pets.map((p) => (
              <Link key={p.id} to={`/account/pets/${p.id}`} className="op-pet">
                <span className="op-pet-badge" aria-hidden="true">{p.name.slice(0, 1)}</span>
                <strong>{p.name}</strong>
                <small>{[SPECIES_LABEL[p.species], p.breed, ageLabel(p.birth_date)].filter(Boolean).join(' · ')}</small>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="op-section">
        <div className="op-section-head"><h2>Updates {unread > 0 && <span className="op-count">{unread}</span>}</h2>{unread > 0 && <button type="button" className="op-link" onClick={markRead}>Mark all read</button>}</div>
        {data.notes.length === 0 ? <p className="op-muted">Updates from {clinic.name} appear here.</p> : (
          <ul className="op-notes">
            {data.notes.map((n) => (
              <li key={n.id} className={n.read_at ? '' : 'unread'}>
                <Icon name="clock" size={18} />
                <div>{n.link ? <Link to={n.link.replace(/^\/c\/[^/]+/, '/account')}><strong>{n.title}</strong></Link> : <strong>{n.title}</strong>}{n.body && <p>{n.body}</p>}<small>{whenLabel(n.created_at)}</small></div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
