import { useEffect, useState } from 'react';
import { useLang } from '../utils/lang.js';
import { supabase } from '../lib/supabase.js';

/** Grooming before & after photos for the owner. */
export default function GroomingGallery({ petId, petName }) {
  const [, t] = useLang();
  const [rows, setRows] = useState([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('grooming_photos').select('*').eq('pet_id', petId).order('taken_on', { ascending: false }).limit(4);
      const out = await Promise.all((data ?? []).map(async (g) => {
        const [a, b] = await Promise.all([g.before_path, g.after_path].map((p) => supabase.storage.from('clinic-files').createSignedUrl(p, 3600)));
        return { ...g, before: a.data?.signedUrl, after: b.data?.signedUrl };
      }));
      setRows(out);
    })();
  }, [petId]);
  if (!rows.length) return null;
  return (
    <section className="op-card groom-gallery">
      <h2>{t('✨ Grooming before & after')}</h2>
      {rows.map((g) => (
        <div key={g.id} className="ba-pair">
          <figure><span>{t('Before')}</span>{g.before && <img src={g.before} alt={`${petName} before grooming`} loading="lazy" />}</figure>
          <figure><span>{t('After')}</span>{g.after && <img src={g.after} alt={`${petName} after grooming`} loading="lazy" />}</figure>
          <small className="muted">{new Date(`${g.taken_on}T00:00:00Z`).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</small>
        </div>
      ))}
    </section>
  );
}
