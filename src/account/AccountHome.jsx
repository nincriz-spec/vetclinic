import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Icon, { serviceIcon } from '../components/Icon.jsx';
import PetAvatar from '../components/PetAvatar.jsx';
import { clinic as content } from '../content/clinic.js';
import { Spinner as Loading } from './AccountLayout.jsx';
import NotificationsCard from './NotificationsCard.jsx';
import TodayMedicines from './TodayMedicines.jsx';
import { useAuth } from './AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import { ageLabel, APPT_STATUS, dayLabel, hhmmLabel, SPECIES_LABEL, todayIn, whenLabel } from '../utils/booking.js';
import { dueIn, greeting, peso } from '../utils/format.js';
import { BirthdayBanner, GreetingPet } from '../components/Delights.jsx';
import EstimateNudge from './EstimateNudge.jsx';
import RateVisit from './RateVisit.jsx';
import AdmissionCard from './AdmissionCard.jsx';
import InviteFriend from './InviteFriend.jsx';

export default function AccountHome() {
  const { clinic, customerId } = useOutletContext();
  const { profile } = useAuth();
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    const today = todayIn();
    const [p, a, n, m, d, inv, vx, fu] = await Promise.all([
      supabase.from('pets').select('*').eq('customer_id', customerId).eq('is_active', true).order('name'),
      supabase.from('appointments').select('id, pet_id, status, start_at, requested_date, requested_time, clinic_message, video_link, pets(name), appointment_types(name, is_online), vet:profiles(full_name)')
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
  const waiting = data.upcoming.filter((a) => a.status === 'requested');
  const unread = data.notes.filter((n) => !n.read_at).length;
  const firstName = profile?.full_name?.split(' ')[0];
  const firstPet = data.pets[0];
  const TILES = ['peach', 'mint', 'sky', 'butter', 'lilac', 'rose'];
  const quick = [
    { label: 'Book', icon: 'calendar', to: '/account/book', tone: 'peach' },
    { label: 'My pets', icon: 'paw', to: '/account/pets', tone: 'mint' },
    { label: 'Medicines', icon: 'pill', to: firstPet ? `/account/pets/${firstPet.id}?tab=medicines` : '/account/pets', tone: 'sky' },
    { label: 'Invoices', icon: 'receipt', to: '/account/invoices', tone: 'butter' },
    { label: 'Call us', icon: 'phone', href: `tel:${content.phoneHref}`, tone: 'lilac' },
  ];

  return (
    <div className="op-page op-home">
      <header className="home-hello">
        <div>
          <span className="home-greet">{greeting()},</span>
          <h1>{firstName || 'there'} <GreetingPet /></h1>
          <p>A happier, healthier day for your pets!</p>
        </div>
        <a href="#updates" className="home-bell" aria-label={`Updates${unread ? `, ${unread} new` : ''}`}>
          <Icon name="bell" size={22} />{unread > 0 && <span className="home-bell-dot">{unread}</span>}
        </a>
      </header>

      <BirthdayBanner pets={data.pets} />
      <AdmissionCard />
      <EstimateNudge customerId={customerId} />
      <RateVisit customerId={customerId} />

      <section className="home-banner">
        <div className="home-banner-text">
          <span className="home-script">Happy pets, brighter lives ♡</span>
          <h2>Because they deserve the best</h2>
          <Link to="/account/book" className="home-banner-btn">Book a visit <Icon name="arrow" size={16} /></Link>
        </div>
        <div className="home-banner-art" aria-hidden="true">
          <PetAvatar pet={{ species: 'dog', name: 'b' }} size={120} className="art-dog" />
          <PetAvatar pet={{ species: 'cat', name: 'a' }} size={92} className="art-cat" />
        </div>
      </section>

      <nav className="home-quick" aria-label="Quick actions">
        {quick.map((q) => {
          const inner = <><span className={`tile tile-${q.tone}`}><Icon name={q.icon} size={22} /></span><span>{q.label}</span></>;
          return q.href ? <a key={q.label} href={q.href} className="home-quick-item">{inner}</a>
            : <Link key={q.label} to={q.to} className="home-quick-item">{inner}</Link>;
        })}
      </nav>

      <NotificationsCard />

      {(next || waiting.length > 0) && (
        <section className="op-section">
          <div className="op-section-head"><h2>Upcoming{next?.pets?.name ? ` for ${next.pets.name}` : ''}</h2><Link to="/account/appointments">View all</Link></div>
          {next && (
            <Link to="/account/appointments" className="care-row care-row-strong">
              <span className="tile tile-peach"><Icon name="calendar" size={20} /></span>
              <div><strong>{next.appointment_types?.name ?? 'Visit'}</strong><small>{[next.pets?.name, next.vet?.full_name].filter(Boolean).join(' · ')}</small><small className="care-when">{whenLabel(next.start_at)}</small></div>
              <span className="op-pill good">Confirmed</span>
            </Link>
          )}
          {next?.video_link && (
            <a className="video-join wide" href={next.video_link} target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3z" /></svg>
              Join {next.pets?.name}’s video call
            </a>
          )}
          {waiting.map((a) => (
            <div key={a.id} className="care-row">
              <span className="tile tile-butter"><Icon name="clock" size={20} /></span>
              <div><strong>{a.appointment_types?.name ?? 'Visit'} · {a.pets?.name}</strong><small>{dayLabel(a.requested_date)}{a.requested_time ? `, ${hhmmLabel(a.requested_time)}` : ''}</small></div>
              <span className="op-pill warn">{APPT_STATUS.requested}</span>
            </div>
          ))}
        </section>
      )}

      {data.owed > 0 && (
        <Link to="/account/invoices" className="care-row care-owed">
          <span className="tile tile-rose"><Icon name="receipt" size={20} /></span>
          <div><strong>Balance to pay: {peso(data.owed)}</strong><small>{data.owedCount} open invoice{data.owedCount === 1 ? '' : 's'}</small></div>
          <Icon name="chevron" size={18} />
        </Link>
      )}

      {data.due.length > 0 && (
        <section className="op-section">
          <div className="op-section-head"><h2>Next care due</h2></div>
          {data.due.map((v) => {
            const d = dueIn(v.date, data.today);
            return (
              <Link key={v.id} to={`/account/book?pet=${v.pet_id}`} className="care-row">
                <span className={`tile tile-${v.what.startsWith('Follow') ? 'sky' : 'mint'}`}><Icon name={v.what.startsWith('Follow') ? 'stethoscope' : 'syringe'} size={20} /></span>
                <div><strong>{v.what}</strong><small>{v.pet} · {dayLabel(v.date)}</small></div>
                <span className={`op-pill ${d.tone}`}>{d.label}</span>
              </Link>
            );
          })}
        </section>
      )}

      <div id="meds"><TodayMedicines meds={data.meds} doses={data.doses} today={data.today} slug={clinic.slug} onChange={load} /></div>

      <section className="op-section">
        <div className="op-section-head"><h2>My pets</h2><Link to="/account/pets">{data.pets.length ? 'View all' : 'Add a pet'}</Link></div>
        <div className="pet-strip">
          {data.pets.map((p) => (
            <Link key={p.id} to={`/account/pets/${p.id}`} className="pet-strip-item">
              <PetAvatar pet={p} size={68} ring />
              <strong>{p.name}</strong>
              <small>{SPECIES_LABEL[p.species]}{p.birth_date ? ` · ${ageLabel(p.birth_date)}` : ''}</small>
            </Link>
          ))}
          <Link to="/account/pets?add=1" className="pet-strip-item">
            <span className="pet-add" aria-hidden="true"><Icon name="plus" size={24} /></span>
            <strong>Add pet</strong>
          </Link>
        </div>
      </section>

      <section className="op-section">
        <div className="op-section-head"><h2>Our services</h2><Link to="/services">See prices</Link></div>
        <div className="home-cats">
          {content.services.filter((s) => s.bookable !== false).slice(0, 6).map((s, i) => (
            <Link key={s.name} to={`/account/book?service=${encodeURIComponent(s.name)}`} className="home-cat">
              <span className={`tile tile-${TILES[i % TILES.length]}`}><Icon name={serviceIcon(s.name)} size={24} /></span>
              <span>{s.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="op-section" id="updates">
        <div className="op-section-head"><h2>Updates {unread > 0 && <span className="op-count">{unread}</span>}</h2>{unread > 0 && <button type="button" className="op-link" onClick={markRead}>Mark all read</button>}</div>
        {data.notes.length === 0 ? <p className="op-muted">Updates from {clinic.name} appear here.</p> : (
          <ul className="op-notes">
            {data.notes.map((n) => (
              <li key={n.id} className={n.read_at ? '' : 'unread'}>
                <Icon name="bell" size={18} />
                <div>{n.link ? <Link to={n.link.startsWith('/') ? n.link.replace(/^\/c\/[^/]+/, '/account') : `/account/${n.link}`}><strong>{n.title}</strong></Link> : <strong>{n.title}</strong>}{n.body && <p>{n.body}</p>}<small>{whenLabel(n.created_at)}</small></div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <InviteFriend />
    </div>
  );
}
