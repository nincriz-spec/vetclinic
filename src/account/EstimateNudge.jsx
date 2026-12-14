import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';

/** On the account home: "You have an estimate to review". */
export default function EstimateNudge({ customerId }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    supabase.from('estimates').select('id, pets!inner(customer_id)', { count: 'exact', head: true })
      .eq('pets.customer_id', customerId).eq('status', 'sent').then(({ count }) => setN(count ?? 0));
  }, [customerId]);
  if (!n) return null;
  return (
    <Link to="/account/estimates" className="est-nudge">
      <span aria-hidden="true">💬</span>
      <span><strong>{n === 1 ? 'You have an estimate to review' : `You have ${n} estimates to review`}</strong><small>Approve it or ask the clinic a question.</small></span>
      <span aria-hidden="true">›</span>
    </Link>
  );
}
