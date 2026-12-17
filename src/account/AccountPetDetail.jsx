import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { petChips } from './AccountPets.jsx';
import { dueIn } from '../utils/format.js';
import { Spinner as Loading } from './AccountLayout.jsx';
import { SleepingPet, VaccineStamps, WeightChart } from '../components/Delights.jsx';
import PetForm from '../components/PetForm.jsx';
import PetIdCard from '../components/PetIdCard.jsx';
import LostPetTag from '../components/LostPetTag.jsx';
import LabValues from '../components/LabValues.jsx';
import PetExtras from '../components/PetExtras.jsx';
import AdmissionCard from './AdmissionCard.jsx';
import HealthTimeline from './HealthTimeline.jsx';
import GroomingGallery from '../components/GroomingGallery.jsx';
import TodayMedicines from './TodayMedicines.jsx';
import { supabase } from '../lib/supabase.js';
import { ageLabel, APPT_STATUS, dateIn, dayLabel, SPECIES_LABEL, timeLabel, todayIn } from '../utils/booking.js';
import { CONDITION_STATUS, courseLabel, isCurrent, scheduleLabel } from '../utils/health.js';

const TONE = { requested: 'warn', confirmed: 'good', completed: 'neutral', declined: 'bad', cancelled: 'muted', no_show: 'bad' };
const COND_TONE = { active: 'warn', chronic: 'neutral', resolved: 'good' };

function longDay(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** A pet's profile for its owner: details, health, medicines and visits. */
export default function AccountPetDetail() {
  const { petId } = useParams();
  const { clinic, customerId } = useOutletContext();
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [params, setParams] = useSearchParams();
  const tab = ['health', 'medicines', 'visits'].includes(params.get('tab')) ? params.get('tab') : 'overview';
  const today = todayIn();

  const load = useCallback(async () => {
    const [p, c, m, d, a, cs, vx, lb, ow, hr] = await Promise.all([
      supabase.from('pets').select('*').eq('id', petId).eq('customer_id', customerId).maybeSingle(),
      supabase.from('pet_conditions').select('*').eq('pet_id', petId).order('status').order('created_at', { ascending: false }),
      supabase.from('pet_medications').select('*, prescriber:profiles(full_name)').eq('pet_id', petId).order('created_at', { ascending: false }),
      supabase.from('medication_doses').select('medication_id, dose_date, dose_time').eq('pet_id', petId).eq('dose_date', today),
      supabase.from('appointments').select('id, status, start_at, requested_date, appointment_types(name), vet:profiles(full_name)')
        .eq('pet_id', petId).order('created_at', { ascending: false }).limit(20),
      supabase.from('consultations').select('*, vet:profiles!consultations_vet_id_fkey(full_name)').eq('pet_id', petId).order('visit_date', { ascending: false }),
      supabase.from('vaccinations').select('*').eq('pet_id', petId).order('given_on', { ascending: false }),
      supabase.from('lab_results').select('*').eq('pet_id', petId).order('taken_on', { ascending: false }),
      supabase.from('customers').select('full_name, phone').eq('id', customerId).maybeSingle(),
      supabase.rpc('pet_health_record', { p_pet_id: petId }),
    ]);
    setData({ pet: p.data, conditions: c.data ?? [], meds: m.data ?? [], doses: d.data ?? [], visits: a.data ?? [],
      consults: cs.data ?? [], vaccines: vx.data ?? [], labs: lb.data ?? [], owner: ow.data, record: Array.isArray(hr.data) ? hr.data : [] });
  }, [petId, customerId, today]);
  useEffect(() => { load(); }, [load]);

  if (!data) return <Loading />;
  const { pet, conditions, meds, doses, visits, consults, vaccines, labs, owner, record } = data;
  const dueSoon = vaccines.filter((v) => v.next_due && !vaccines.some((w) => w.vaccine === v.vaccine && w.given_on > v.given_on));
  if (!pet) return <div className="op-page"><h1 className="op-title">Pet not found</h1><Link to={`/account/pets`}>Back to my pets</Link></div>;

  const current = meds.filter((m) => isCurrent(m, today));
  const past = meds.filter((m) => !isCurrent(m, today));
  const facts = [
    ['Species', [SPECIES_LABEL[pet.species], pet.breed].filter(Boolean).join(' · ')],
    ['Sex', pet.sex === 'unknown' ? null : `${pet.sex === 'female' ? 'Female' : 'Male'}${pet.neutered == null ? '' : pet.neutered ? ', spayed/neutered' : ', not neutered'}`],
    ['Birthday', pet.birth_date ? `${longDay(pet.birth_date)} (${ageLabel(pet.birth_date)})` : null],
    ['Weight', pet.weight_kg ? `${Number(pet.weight_kg)} kg` : null],
    ['Colour', pet.color],
    ['Microchip', pet.microchip],
  ].filter(([, v]) => v);

  const activeConds = conditions.filter((c) => c.status !== 'resolved');
  const vaxDue = dueSoon.filter((v) => v.next_due <= addDays(today, 30));
  const vaxOverdue = dueSoon.filter((v) => v.next_due < today);
  const nextVisit = visits.filter((a) => a.status === 'confirmed' && a.start_at && new Date(a.start_at) > new Date())
    .sort((x, y) => x.start_at.localeCompare(y.start_at))[0];
  const followUps = consults.filter((c) => c.status === 'final' && c.follow_up_date && c.follow_up_date >= addDays(today, -60) && c.follow_up_date <= addDays(today, 60));
  const careDue = [
    ...dueSoon.filter((v) => v.next_due <= addDays(today, 60)).map((v) => ({ id: `v${v.id}`, icon: 'syringe', tone: 'mint', title: v.vaccine, sub: VACCINE_KIND[v.kind] ?? 'Vaccine', date: v.next_due })),
    ...followUps.map((c) => ({ id: `f${c.id}`, icon: 'stethoscope', tone: 'sky', title: 'Follow-up visit', sub: c.follow_up_note || c.reason || 'Check-up', date: c.follow_up_date })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const tiles = [
    activeConds.length
      ? { icon: 'heart', tone: 'rose', title: `${activeConds.length} condition${activeConds.length === 1 ? '' : 's'}`, sub: 'Being looked after', go: 'health' }
      : { icon: 'heart', tone: 'mint', title: 'Good health', sub: 'No active conditions', go: 'health' },
    vaxOverdue.length
      ? { icon: 'syringe', tone: 'rose', title: 'Vaccine overdue', sub: vaxOverdue[0].vaccine, go: 'health' }
      : vaxDue.length
        ? { icon: 'syringe', tone: 'butter', title: 'Vaccine due soon', sub: vaxDue[0].vaccine, go: 'health' }
        : { icon: 'syringe', tone: 'sky', title: vaccines.length ? 'Up to date' : 'No vaccines yet', sub: 'Vaccinations', go: 'health' },
    { icon: 'pill', tone: current.length ? 'peach' : 'lilac', title: current.length ? `${current.length} medicine${current.length === 1 ? '' : 's'}` : 'No medicines', sub: current.length ? 'Current course' : 'Nothing to give', go: 'medicines' },
    { icon: 'scale', tone: 'lilac', title: pet.weight_kg ? `${Number(pet.weight_kg)} kg` : 'Weight', sub: pet.weight_kg ? 'Last weight' : 'Not recorded', go: 'overview' },
  ];
  const TABS = [['overview', 'Overview'], ['health', 'Health'], ['medicines', 'Medicines'], ['visits', 'Visits']];
  const setTab = (t) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true });

  return (
    <div className="op-page pet-page">
      <div className="pet-top">
        <Link to={`/account/pets?pet=${pet.id}`} className="round-btn" aria-label="Back to my pets"><Icon name="back" size={20} /></Link>
        <h1>{pet.name}</h1>
        <button type="button" className="round-btn wide" onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</button>
      </div>

      {editing ? (
        <section className="op-card">
          <PetForm clinicId={clinic.id} customerId={customerId} pet={pet} compact
            onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); load(); }} />
        </section>
      ) : (
        <PetIdCard pet={pet} owner={owner} />
      )}
      <AdmissionCard petId={pet.id} />
      <PetExtras petId={pet.id} petName={pet.name} />
      <GroomingGallery petId={pet.id} petName={pet.name} />
      {pet.allergies && <p className="op-alert">Allergies: {pet.allergies}</p>}

      <div className="pet-tabs" role="tablist">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`pet-tab${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="status-tiles">
            {tiles.map((t) => (
              <button key={t.title + t.sub} type="button" className={`status-tile tone-${t.tone}`} onClick={() => setTab(t.go)}>
                <span className={`tile tile-${t.tone}`}><Icon name={t.icon} size={20} /></span>
                <strong>{t.title}</strong><small>{t.sub}</small>
              </button>
            ))}
          </div>

          <section className="op-section">
            <div className="op-section-head"><h2>Next care due</h2></div>
            {nextVisit && (
              <div className="care-row care-row-strong">
                <span className="tile tile-peach"><Icon name="calendar" size={20} /></span>
                <div><strong>{nextVisit.appointment_types?.name ?? 'Visit'}</strong><small>{nextVisit.vet?.full_name ?? 'Booked visit'}</small></div>
                <div className="care-date"><span>{dayLabel(dateIn(nextVisit.start_at))}</span><span className="op-pill good">{timeLabel(nextVisit.start_at)}</span></div>
              </div>
            )}
            {careDue.length === 0 && !nextVisit && <p className="op-muted">Nothing due right now. Vaccines and follow-ups from {clinic.name} will show here.</p>}
            {careDue.map((c) => {
              const d = dueIn(c.date, today);
              return (
                <Link key={c.id} to={`/account/book?pet=${pet.id}`} className="care-row">
                  <span className={`tile tile-${c.tone}`}><Icon name={c.icon} size={20} /></span>
                  <div><strong>{c.title}</strong><small>{c.sub}</small></div>
                  <div className="care-date"><span>{dayLabel(c.date)}</span><span className={`op-pill ${d.tone}`}>{d.label}</span></div>
                </Link>
              );
            })}
          </section>

          <WeightChart consults={consults} pet={pet} />

          <LostPetTag pet={pet} ownerPhone={owner?.phone} onSaved={load} />

          <TodayMedicines meds={meds} doses={doses} today={today} slug={clinic.slug} showPet={false} onChange={load} />

          {facts.length > 0 && (
            <section className="op-section">
              <h2>About {pet.name}</h2>
              <dl className="op-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </section>
          )}
        </>
      )}

      {tab === 'health' && (
        <>
          <section className="op-section">
            <HealthTimeline petId={pet.id} petName={pet.name} title={`${pet.name}’s health record`} rows={record} />
          </section>
          <section className="op-section">
            <h2>Visit summaries</h2>
            {consults.length === 0 ? <p className="op-muted">Notes from your vet appear here after each consultation.</p> : (
              <div className="op-consults">
                {consults.map((c) => (
                  <details key={c.id} className="op-consult">
                    <summary>
                      <span className="op-consult-date">{longDay(c.visit_date)}</span>
                      <strong>{c.reason ?? 'Consultation'}</strong>
                      {c.diagnosis && <span className="op-muted">{c.diagnosis}</span>}
                    </summary>
                    <dl className="op-consult-body">
                      {c.vet?.full_name && <><dt>Vet</dt><dd>{c.vet.full_name}</dd></>}
                      {(c.weight_kg || c.temperature_c) && <><dt>Checks</dt><dd>{[c.weight_kg && `${Number(c.weight_kg)} kg`, c.temperature_c && `${Number(c.temperature_c)} °C`].filter(Boolean).join(' · ')}</dd></>}
                      {c.symptoms && <><dt>Symptoms</dt><dd>{c.symptoms}</dd></>}
                      {c.observations && <><dt>Examination</dt><dd>{c.observations}</dd></>}
                      {c.diagnosis && <><dt>Diagnosis</dt><dd>{c.diagnosis}</dd></>}
                      {c.treatment_plan && <><dt>Treatment</dt><dd>{c.treatment_plan}</dd></>}
                      {c.follow_up_date && <><dt>Follow-up</dt><dd>{longDay(c.follow_up_date)}{c.follow_up_note ? ` · ${c.follow_up_note}` : ''}</dd></>}
                    </dl>
                  </details>
                ))}
              </div>
            )}
          </section>

          <section className="op-section">
            <div className="vax-head">
              <h2>Vaccinations and deworming</h2>
              {vaccines.length > 0 && <Link to={`/account/pets/${pet.id}/vaccines`} className="op-btn op-btn-sm vax-dl"><Icon name="file" size={16} />Vaccination record</Link>}
            </div>
            {vaccines.length === 0
              ? <SleepingPet species={pet.species === 'dog' ? 'dog' : 'cat'} title="No vaccinations yet">{pet.name} is waiting for a first jab. Vaccines from {clinic.name} appear here as stamps.</SleepingPet>
              : <VaccineStamps vaccines={vaccines} petId={pet.id} kindLabel={VACCINE_KIND} />}
          </section>

          {labs.length > 0 && (
            <section className="op-section">
              <h2>Lab results</h2>
              <ul className="op-conds">
                {labs.map((l) => (
                  <li key={l.id}>
                    <div><strong>{l.test_name}</strong> <small>{longDay(l.taken_on)}</small></div>
                    {l.result && <p>{l.result}</p>}
                    {Array.isArray(l.lab_values) && l.lab_values.length > 0 && <LabValues values={l.lab_values} />}
                    {l.file_path && <button type="button" className="op-link" onClick={() => openFile(l.file_path)}>Open {l.file_name ?? 'attachment'}</button>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="op-section">
            <h2>Health conditions</h2>
            {conditions.length === 0 ? <p className="op-muted">No conditions recorded by the clinic.</p> : (
              <ul className="op-conds">
                {conditions.map((c) => (
                  <li key={c.id}>
                    <div><strong>{c.name}</strong> <span className={`op-pill ${COND_TONE[c.status]}`}>{CONDITION_STATUS[c.status]}</span></div>
                    {c.diagnosed_on && <small>Since {longDay(c.diagnosed_on)}</small>}
                    {c.notes && <p>{c.notes}</p>}
                  </li>
                ))}
              </ul>
            )}
            <p className="op-muted small">Health records are kept by {clinic.name}. Ask the clinic if something needs updating.</p>
          </section>
        </>
      )}

      {tab === 'medicines' && (
        <>
          <TodayMedicines meds={meds} doses={doses} today={today} slug={clinic.slug} showPet={false} onChange={load} />
          <section className="op-section">
            <h2>Current medicines</h2>
            {current.length === 0 ? <p className="op-muted">No current medicines.</p> : (
              <div className="op-med-list">{current.map((m) => <MedCard key={m.id} m={m} today={today} conditions={conditions} />)}</div>
            )}
          </section>
          <section className="op-section">
            <h2>Medicine history</h2>
            {past.length === 0 && !record.some((r) => r.kind === 'admitted') ? <p className="op-muted">Finished medicines and medicines given during hospital stays are kept here.</p> : (
              <>
                {past.length > 0 && <div className="op-med-list">{past.map((m) => <MedCard key={m.id} m={m} today={today} conditions={conditions} />)}</div>}
                {record.filter((r) => r.kind === 'admitted' && r.detail).map((r) => (
                  <div key={r.ref} className="op-stay-meds">
                    <p className="op-stay-meds-head">🏥 Given during hospital stay · {dayLabel(r.day)}{r.note ? ` · ${r.note}` : ''}</p>
                    <ul>{r.detail.split('; ').map((x) => <li key={x}>{x}</li>)}</ul>
                    <p className="op-muted small">{r.title.replace(/^Admitted: /, 'Reason: ')}</p>
                  </div>
                ))}
              </>
            )}
          </section>
        </>
      )}

      {tab === 'visits' && (() => {
        const now = Date.now();
        const isUpcoming = (a) => ['requested', 'confirmed'].includes(a.status) && (!a.start_at || new Date(a.start_at).getTime() > now - 3 * 3600000);
        const upcoming = visits.filter(isUpcoming).sort((x, y) => (x.start_at ?? x.requested_date ?? '').localeCompare(y.start_at ?? y.requested_date ?? ''));
        const pastVisits = visits.filter((a) => !isUpcoming(a));
        const stays = record.filter((r) => ['admitted', 'boarding', 'grooming'].includes(r.kind));
        const doneOn = (day) => record.filter((r) => r.day === day && !['admitted', 'discharged', 'boarding', 'grooming'].includes(r.kind));
        const row = (a, past) => {
          const day = a.start_at ? dateIn(a.start_at) : a.requested_date;
          const done = past ? doneOn(day) : [];
          return (
            <li key={a.id} className="op-appt">
              <div className="op-appt-when">
                <strong>{dayLabel(day)}</strong>
                <span>{a.start_at ? timeLabel(a.start_at) : 'requested'}</span>
              </div>
              <div className="op-appt-main">
                <div>{a.appointment_types?.name ?? 'Visit'} <span className={`op-pill ${TONE[a.status]}`}>{APPT_STATUS[a.status]}</span></div>
                {a.vet?.full_name && <small>With {a.vet.full_name}</small>}
                {done.length > 0 && (
                  <ul className="op-done">{done.map((r) => <li key={`${r.kind}-${r.ref}`}>✓ {r.title}{r.by ? <span> · by {r.by}</span> : null}</li>)}</ul>
                )}
              </div>
            </li>
          );
        };
        return (
          <>
            <section className="op-section">
              <h2>Upcoming visits</h2>
              {upcoming.length === 0 ? <p className="op-muted">No upcoming visits. Book one anytime.</p> : <ul className="op-appts">{upcoming.map((a) => row(a, false))}</ul>}
            </section>
            <section className="op-section">
              <h2>Visit history</h2>
              {pastVisits.length === 0 ? <p className="op-muted">Past visits, and what was done at each one, are kept here.</p> : <ul className="op-appts">{pastVisits.map((a) => row(a, true))}</ul>}
            </section>
            {stays.length > 0 && (
              <section className="op-section">
                <h2>Stays at the clinic</h2>
                <ul className="op-appts">
                  {stays.map((r) => {
                    const out = record.find((x) => x.kind === 'discharged' && x.ref === r.ref);
                    return (
                      <li key={`${r.kind}-${r.ref}`} className="op-appt">
                        <div className="op-appt-when"><strong>{dayLabel(r.day)}</strong><span>{r.time ? timeLabel(`${r.day}T${r.time}:00+08:00`) : ''}</span></div>
                        <div className="op-appt-main">
                          <div>{r.title}{r.note && <span className="op-pill warn">{r.note}</span>}</div>
                          {out && <small>Discharged {dayLabel(out.day)}{out.time ? ` · ${timeLabel(`${out.day}T${out.time}:00+08:00`)}` : ''}</small>}
                          {r.detail && <small>{r.detail}</small>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        );
      })()}

      <Link to={`/account/book?pet=${pet.id}`} className="cta-wide cta-sticky">Book an appointment <Icon name="arrow" size={18} /></Link>
    </div>
  );
}

const VACCINE_KIND = { vaccine: 'Vaccine', deworming: 'Deworming', flea_tick: 'Flea and tick' };

function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function openFile(path) {
  const w = window.open('', '_blank');
  const { data } = await supabase.storage.from('clinic-files').createSignedUrl(path, 300);
  if (data?.signedUrl) { if (w) w.location.href = data.signedUrl; else window.location.href = data.signedUrl; } else w?.close();
}

function MedCard({ m, today, conditions }) {
  const cond = conditions.find((c) => c.id === m.condition_id);
  return (
    <article className={`op-med${isCurrent(m, today) ? '' : ' past'}`}>
      <div className="op-med-head"><strong>{m.name}</strong><span className="op-med-dose">{m.dose}</span></div>
      <p>{scheduleLabel(m)}{m.instructions ? ` · ${m.instructions}` : ''}</p>
      <small>{courseLabel(m, today)}{cond ? ` · For ${cond.name.toLowerCase()}` : ''}{m.prescriber?.full_name ? ` · ${m.prescriber.full_name}` : ''}</small>
      {m.notes && <p className="op-msg">{m.notes}</p>}
    </article>
  );
}
