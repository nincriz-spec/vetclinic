import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Spinner as Loading } from './AccountLayout.jsx';
import PetForm from '../components/PetForm.jsx';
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
  const today = todayIn();

  const load = useCallback(async () => {
    const [p, c, m, d, a, cs, vx, lb] = await Promise.all([
      supabase.from('pets').select('*').eq('id', petId).eq('customer_id', customerId).maybeSingle(),
      supabase.from('pet_conditions').select('*').eq('pet_id', petId).order('status').order('created_at', { ascending: false }),
      supabase.from('pet_medications').select('*, prescriber:profiles(full_name)').eq('pet_id', petId).order('created_at', { ascending: false }),
      supabase.from('medication_doses').select('medication_id, dose_date, dose_time').eq('pet_id', petId).eq('dose_date', today),
      supabase.from('appointments').select('id, status, start_at, requested_date, appointment_types(name), vet:profiles(full_name)')
        .eq('pet_id', petId).order('created_at', { ascending: false }).limit(20),
      supabase.from('consultations').select('*, vet:profiles!consultations_vet_id_fkey(full_name)').eq('pet_id', petId).order('visit_date', { ascending: false }),
      supabase.from('vaccinations').select('*').eq('pet_id', petId).order('given_on', { ascending: false }),
      supabase.from('lab_results').select('*').eq('pet_id', petId).order('taken_on', { ascending: false }),
    ]);
    setData({ pet: p.data, conditions: c.data ?? [], meds: m.data ?? [], doses: d.data ?? [], visits: a.data ?? [],
      consults: cs.data ?? [], vaccines: vx.data ?? [], labs: lb.data ?? [] });
  }, [petId, customerId, today]);
  useEffect(() => { load(); }, [load]);

  if (!data) return <Loading />;
  const { pet, conditions, meds, doses, visits, consults, vaccines, labs } = data;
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

  return (
    <div className="op-page">
      <Link to={`/account/pets`} className="op-back">← My pets</Link>

      <section className="op-card op-profile">
        <div className="op-profile-head">
          <span className="op-pet-badge lg" aria-hidden="true">{pet.name.slice(0, 1)}</span>
          <div>
            <h1 className="op-title">{pet.name}</h1>
            <p className="op-muted">{[SPECIES_LABEL[pet.species], pet.breed, ageLabel(pet.birth_date)].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="op-profile-actions">
            <button type="button" className="op-btn op-btn-light op-btn-sm" onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit details'}</button>
            <Link className="op-btn op-btn-sm" to={`/account/book?pet=${pet.id}`}>Book a visit</Link>
          </div>
        </div>
        {editing ? (
          <PetForm clinicId={clinic.id} customerId={customerId} pet={pet} compact
            onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); load(); }} />
        ) : (
          <>
            {facts.length > 0 && <dl className="op-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {pet.allergies && <p className="op-alert-box"><strong>Allergies:</strong> {pet.allergies}</p>}
          </>
        )}
      </section>

      <TodayMedicines meds={meds} doses={doses} today={today} slug={clinic.slug} showPet={false} onChange={load} />

      {dueSoon.some((v) => v.next_due <= addDays(today, 30)) && (
        <p className="op-note"><strong>Due soon:</strong> {dueSoon.filter((v) => v.next_due <= addDays(today, 30)).map((v) => `${v.vaccine} (${v.next_due < today ? 'overdue since ' : ''}${longDay(v.next_due)})`).join(', ')}. <Link to={`/account/book?pet=${pet.id}`}>Book a visit</Link></p>
      )}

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
        <h2>Vaccinations and deworming</h2>
        {vaccines.length === 0 ? <p className="op-muted">None recorded yet.</p> : (
          <ul className="op-conds">
            {vaccines.map((v) => (
              <li key={v.id}>
                <div><strong>{v.vaccine}</strong> <span className="op-pill neutral">{VACCINE_KIND[v.kind]}</span></div>
                <small>Given {longDay(v.given_on)}{v.next_due ? ` · next due ${longDay(v.next_due)}` : ''}</small>
              </li>
            ))}
          </ul>
        )}
      </section>

      {labs.length > 0 && (
        <section className="op-section">
          <h2>Lab results</h2>
          <ul className="op-conds">
            {labs.map((l) => (
              <li key={l.id}>
                <div><strong>{l.test_name}</strong> <small>{longDay(l.taken_on)}</small></div>
                {l.result && <p>{l.result}</p>}
                {l.file_path && <button type="button" className="op-link" onClick={() => openFile(l.file_path)}>Open {l.file_name ?? 'attachment'}</button>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="op-section">
        <h2>Medicines</h2>
        {current.length === 0 ? <p className="op-muted">No current medicines.</p> : (
          <div className="op-med-list">{current.map((m) => <MedCard key={m.id} m={m} today={today} conditions={conditions} />)}</div>
        )}
        {past.length > 0 && (
          <details className="op-past">
            <summary>Past medicines ({past.length})</summary>
            <div className="op-med-list">{past.map((m) => <MedCard key={m.id} m={m} today={today} conditions={conditions} />)}</div>
          </details>
        )}
      </section>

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

      <section className="op-section">
        <h2>Visits</h2>
        {visits.length === 0 ? <p className="op-muted">No visits yet.</p> : (
          <ul className="op-appts">
            {visits.map((a) => (
              <li key={a.id} className="op-appt">
                <div className="op-appt-when">
                  <strong>{dayLabel(a.start_at ? dateIn(a.start_at) : a.requested_date)}</strong>
                  <span>{a.start_at ? timeLabel(a.start_at) : 'requested'}</span>
                </div>
                <div className="op-appt-main">
                  <div>{a.appointment_types?.name ?? 'Visit'} <span className={`op-pill ${TONE[a.status]}`}>{APPT_STATUS[a.status]}</span></div>
                  {a.vet?.full_name && <small>With {a.vet.full_name}</small>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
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
