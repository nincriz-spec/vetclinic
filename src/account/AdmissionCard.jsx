import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import PetAvatar from '../components/PetAvatar.jsx';
import { hhmmLabel } from '../utils/booking.js';
import { useLang } from '../utils/lang.js';

/**
 * "Luningning is staying with us": shown while a pet is admitted.
 * Lists today's medicine times with a tick for each dose given. Refreshes every 2 minutes.
 * petId: show only that pet (pet page); without it, every admitted pet (account home).
 */
export default function AdmissionCard({ petId }) {
  const [, t] = useLang();
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let alive = true;
    const load = () => supabase.rpc('my_admissions').then(({ data }) => { if (alive) setRows(Array.isArray(data) ? data : []); });
    load();
    const id = setInterval(load, 120000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  const list = petId ? rows.filter((r) => r.pet_id === petId) : rows;
  if (!list.length) return null;
  return list.map((a) => {
    const since = new Date(a.admitted_at).toLocaleString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    return (
      <section key={a.pet_id} className="op-card admit-card">
        <div className="admit-head">
          <span className="admit-pet"><PetAvatar pet={{ species: a.species, name: a.pet_name }} size={56} /></span>
          <div>
            <p className="admit-kicker">🏥 {t('Staying at the clinic')}</p>
            <h2>{a.pet_name} {t('is in good hands')}</h2>
            <p className="muted small">{t('Admitted')} {since} · {a.reason}</p>
          </div>
        </div>
        {a.meds.length > 0 && (
          <div className="admit-meds">
            <p className="admit-sub">{t('Today’s medicines')}</p>
            {a.meds.map((m) => (
              <div key={m.name} className="admit-med">
                <span className="admit-med-name">{m.name}{m.dose ? <span className="muted"> · {m.dose}</span> : null}</span>
                <span className="admit-times">
                  {(m.times ?? []).map((x) => (
                    <span key={x.time} className={`admit-time${x.given ? ' given' : ''}`}>{x.given ? '✓ ' : ''}{hhmmLabel(x.time)}</span>
                  ))}
                </span>
              </div>
            ))}
            <p className="muted small admit-note">{t('✓ means the dose was given. We’ll message you as soon as')} {a.pet_name} {t('is ready to go home.')}</p>
          </div>
        )}
        {!petId && <Link className="op-link" to={`/account/pets/${a.pet_id}`}>{t('Open')} {a.pet_name}’s {t('page')}</Link>}
      </section>
    );
  });
}
