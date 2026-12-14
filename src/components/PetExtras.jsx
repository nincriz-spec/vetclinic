import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** On the owner's pet page: wellness packages and a current boarding stay. */
export default function PetExtras({ petId, petName }) {
  const [d, setD] = useState(null);
  useEffect(() => {
    Promise.all([
      supabase.from('pet_packages').select('id, name, uses, used').eq('pet_id', petId).order('created_at', { ascending: false }),
      supabase.from('boarding_stays').select('id, kind, check_in, check_out').eq('pet_id', petId).eq('status', 'in'),
    ]).then(([a, b]) => setD({ packs: (a.data ?? []).filter((k) => k.used < k.uses), stays: b.data ?? [] }));
  }, [petId]);
  if (!d || (!d.packs.length && !d.stays.length)) return null;
  return (
    <section className="op-card pet-extras">
      {d.stays.map((s) => (
        <p key={s.id} className="extra-stay">🏡 {petName} is {s.kind === 'grooming' ? 'at the clinic for grooming' : 'staying with us'}: {day(s.check_in)} to {day(s.check_out)}.</p>
      ))}
      {d.packs.map((k) => (
        <div key={k.id} className="extra-pack">
          <strong>{k.name}</strong>
          <div className="pack-dots" aria-hidden="true">{Array.from({ length: k.uses }, (_, i) => <i key={i} className={i < k.used ? 'on' : ''}>{i < k.used ? '✓' : ''}</i>)}</div>
          <span>{k.uses - k.used} of {k.uses} visits left</span>
        </div>
      ))}
    </section>
  );
}
