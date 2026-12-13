import { useEffect, useState } from 'react';
import { ConfirmedToast } from '../components/Celebration.jsx';
import { supabase } from '../lib/supabase.js';
import { whenLabel } from '../utils/booking.js';

const KEY = 'cn-celebrated-visits';

function seen() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
}
function remember(id) {
  try {
    const s = seen(); s.add(id);
    localStorage.setItem(KEY, JSON.stringify([...s].slice(-200)));
  } catch { /* storage may be blocked; the toast just shows again next time */ }
}

/**
 * Once per confirmed upcoming visit, celebrate it with a small toast:
 * cat paws for cats, dog paws for dogs.
 */
export default function ConfirmedWatcher({ customerId }) {
  const [visit, setVisit] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = await supabase.from('appointments')
        .select('id, start_at, pets(name, species), appointment_types(name), vet:profiles(full_name)')
        .eq('customer_id', customerId).eq('status', 'confirmed')
        .gte('start_at', new Date().toISOString()).order('start_at').limit(10);
      const done = seen();
      const next = (data ?? []).find((a) => !done.has(a.id));
      if (alive && next) { remember(next.id); setVisit(next); }
    })();
    return () => { alive = false; };
  }, [customerId]);

  if (!visit) return null;
  const vet = visit.vet?.full_name;
  return (
    <ConfirmedToast
      species={visit.pets?.species}
      title={`${visit.pets?.name ?? 'Your pet'}’s visit is confirmed! 🐾`}
      onClose={() => setVisit(null)}
    >
      {whenLabel(visit.start_at)}{vet ? ` with ${/^dr\.?\s/i.test(vet) ? vet : `Dr. ${vet}`}` : ''}
    </ConfirmedToast>
  );
}
