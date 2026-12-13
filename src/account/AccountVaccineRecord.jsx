import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Spinner } from './AccountLayout.jsx';
import { supabase } from '../lib/supabase.js';
import { SPECIES_LABEL, todayIn } from '../utils/booking.js';

const KIND = { vaccine: 'Vaccine', deworming: 'Deworming', flea_tick: 'Flea and tick' };
const day = (iso) => (iso ? new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '');
const doctor = (n) => (!n ? '' : /^dr\.?\s/i.test(n) ? n : `Dr. ${n}`);

/**
 * A printable copy of a pet's vaccination record for its owner.
 * It is not signed: signed certificates come from the clinic.
 */
export default function AccountVaccineRecord() {
  const { petId, vaccId } = useParams();
  const { clinic, customerId } = useOutletContext();
  const [d, setD] = useState(null);

  useEffect(() => {
    (async () => {
      const [p, o, h, v] = await Promise.all([
        supabase.from('pets').select('*').eq('id', petId).eq('customer_id', customerId).maybeSingle(),
        supabase.from('customers').select('full_name, phone').eq('id', customerId).maybeSingle(),
        supabase.rpc('clinic_billing_header', { p_clinic_id: clinic.id }),
        supabase.rpc('owner_vaccine_record', { p_pet_id: petId }),
      ]);
      setD({ pet: p.data, owner: o.data, header: h.data?.[0] ?? clinic, rows: v.data ?? [], error: v.error?.message });
    })();
  }, [petId, customerId, clinic]);

  if (!d) return <Spinner />;
  const { pet, owner, header } = d;
  const one = vaccId ? d.rows.find((r) => r.id === vaccId) : null;
  const rows = vaccId ? (one ? [one] : []) : d.rows;
  if (!pet) return <div className="op-page"><h1 className="op-title">Pet not found</h1><Link to="/account/pets">Back to my pets</Link></div>;

  // A plain-text summary for sharing to Messenger, WhatsApp, Viber or SMS.
  const shareText = [
    `${pet.name}'s ${one ? 'vaccination certificate' : 'vaccination record'} from ${header?.name ?? 'the clinic'}:`,
    ...rows.map((r) => `• ${r.vaccine}, given ${day(r.given_on)}${r.vet_name ? ` by ${doctor(r.vet_name)}${r.vet_license ? ` (PRC ${r.vet_license})` : ''}` : ''}${r.next_due ? `, next due ${day(r.next_due)}` : ''}`),
    header?.phone ? `Clinic: ${header.phone}` : '',
  ].filter(Boolean).join('\n');
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  async function shareIt() {
    try { await navigator.share({ title: `${pet.name}'s vaccinations`, text: shareText }); } catch { /* closed the share sheet */ }
  }

  const sex = pet.sex === 'female' ? 'Female' : pet.sex === 'male' ? 'Male' : null;
  const facts = [
    ['Pet', pet.name],
    ['Species / breed', [SPECIES_LABEL[pet.species], pet.breed].filter(Boolean).join(' · ')],
    ['Sex', sex],
    ['Birthday', pet.birth_date ? day(pet.birth_date) : null],
    ['Colour', pet.color],
    ['Microchip', pet.microchip],
    ['Owner', owner?.full_name],
  ].filter(([, val]) => val);

  return (
    <div className="op-page">
      <div className="op-section-head no-print">
        <Link to={vaccId ? `/account/pets/${pet.id}/vaccines` : `/account/pets/${pet.id}?tab=health`} className="op-back">← {vaccId ? 'All vaccinations' : pet.name}</Link>
        <div className="share-row">
          {canShare && <button type="button" className="op-btn op-btn-sm share-btn" onClick={shareIt} disabled={!rows.length}>Share</button>}
          <a className="op-btn op-btn-sm share-wa" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer" aria-disabled={!rows.length}>WhatsApp</a>
          <button type="button" className="op-btn op-btn-sm op-btn-light" onClick={() => window.print()} disabled={!rows.length}>Save PDF</button>
        </div>
      </div>

      <article className="doc vax-doc" aria-label={`Vaccination record for ${pet.name}`}>
        <header className="doc-head">
          <div className="doc-seller">
            <strong>{header?.name}</strong>
            {header?.address && <span>{header.address}</span>}
            {(header?.phone || header?.email) && <span>{[header.phone, header.email].filter(Boolean).join(' · ')}</span>}
          </div>
          <div className="doc-title">
            <h2>{one ? 'Vaccination Certificate' : 'Vaccination Record'}</h2>
            <span className="vax-sub">Owner’s copy · {day(todayIn())}</span>
          </div>
        </header>

        <dl className="vax-facts">
          {facts.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}
        </dl>

        {one && (
          <p className="vax-cert-text">
            This is to certify that <strong>{pet.name}</strong>{SPECIES_LABEL[pet.species] ? `, a ${SPECIES_LABEL[pet.species].toLowerCase()}` : ''}{owner?.full_name ? ` owned by ${owner.full_name},` : ''} was
            given <strong>{one.vaccine}</strong>{one.kind && one.kind !== 'vaccine' ? ` (${(KIND[one.kind] ?? one.kind).toLowerCase()})` : ''} on <strong>{day(one.given_on)}</strong>
            {one.vet_name ? <> by <strong>{doctor(one.vet_name)}</strong>{one.vet_license ? `, PRC Lic. No. ${one.vet_license}` : ''}</> : ` at ${header?.name}`}.
            {one.next_due && <> The next dose is due on <strong>{day(one.next_due)}</strong>.</>}
          </p>
        )}

        {vaccId && !one ? <p className="op-muted">This vaccination wasn’t found.</p> : d.error ? <p className="op-muted">We couldn’t load the record right now. Please try again later.</p>
          : rows.length === 0 ? <p className="op-muted">No vaccinations recorded yet.</p> : (
          <div className="table-wrap">
            <table className="table doc-table">
              <thead><tr><th>Date given</th><th>Vaccine / treatment</th><th>Lot no.</th><th>Next due</th><th>Given by</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{vaccId ? day(r.given_on) : <Link className="vax-date" to={`/account/pets/${pet.id}/vaccines/${r.id}`} title="Open this vaccination certificate">{day(r.given_on)}</Link>}</td>
                    <td>{r.vaccine}<span className="doc-kind">{KIND[r.kind] ?? r.kind}</span></td>
                    <td className="mono">{r.batch_no || '—'}</td>
                    <td>{r.next_due ? day(r.next_due) : '—'}</td>
                    <td>{r.vet_name ? doctor(r.vet_name) : header?.name}{r.vet_license && <span className="doc-kind">PRC Lic. No. {r.vet_license}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="vax-note">
          This is a copy of {pet.name}’s vaccination {one ? 'certificate' : 'record'} as kept by {header?.name}. It is <strong>not signed</strong>.
          For a signed vaccination certificate (for travel, boarding, grooming or LGU requirements), please request one from the clinic{header?.phone ? ` at ${header.phone}` : ''}.
        </p>
      </article>
    </div>
  );
}
