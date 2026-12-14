import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { SleepingPet } from '../components/Delights.jsx';

const peso = (n) => `₱${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const STATUS = { sent: 'Waiting for your answer', approved: 'Approved ✓', question: 'Question sent', declined: 'Declined' };

/** Cost estimates from the clinic: approve, ask a question, or decline. */
export default function AccountEstimates() {
  const { customerId } = useOutletContext();
  const [rows, setRows] = useState(null);
  const [asking, setAsking] = useState(null);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('estimates').select('*, pets!inner(name, customer_id)').eq('pets.customer_id', customerId).order('created_at', { ascending: false });
    setRows(data ?? []);
  }, [customerId]);
  useEffect(() => { load(); }, [load]);

  async function answer(id, action, message) {
    setMsg('');
    const { error } = await supabase.rpc('respond_estimate', { p_id: id, p_action: action, p_message: message ?? null });
    if (error) { setMsg(error.message); return; }
    setAsking(null); setText('');
    setMsg(action === 'approved' ? 'Approved. Thank you! The clinic can see it now. 🐾' : action === 'question' ? 'Question sent. The clinic will get back to you.' : 'Declined. The clinic can see your answer.');
    load();
  }

  if (!rows) return <p className="muted">Loading…</p>;
  return (
    <div className="op-page">
      <h1 className="op-title">Estimates</h1>
      <p className="muted">Costs the clinic expects before a treatment. Approve when you’re happy, or ask a question.</p>
      {msg && <p className="op-alert ok" role="status">{msg}</p>}
      {rows.length === 0 ? <SleepingPet title="No estimates right now" /> : rows.map((e) => (
        <section key={e.id} className={`op-card est-card est-${e.status}`}>
          <div className="est-top"><h2>{e.title}</h2><span className="est-status">{STATUS[e.status]}</span></div>
          <p className="muted small">For {e.pets.name} · {new Date(e.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}</p>
          <ul className="est-items">
            {e.items.map((it, i) => <li key={i}><span>{it.label}</span><span>{it.high != null && it.high !== it.low ? `${peso(it.low)} – ${peso(it.high)}` : peso(it.low)}</span></li>)}
          </ul>
          <p className="est-sum"><span>Total</span><strong>{Number(e.total_high) !== Number(e.total_low) ? `${peso(e.total_low)} – ${peso(e.total_high)}` : peso(e.total_low)}</strong></p>
          {e.note && <p className="muted small">{e.note}</p>}
          {e.owner_message && <p className="small">You asked: “{e.owner_message}”</p>}
          {e.status !== 'approved' && e.status !== 'declined' && (
            asking === e.id ? (
              <form className="est-ask" onSubmit={(ev) => { ev.preventDefault(); answer(e.id, 'question', text); }}>
                <textarea rows={3} value={text} maxLength={500} onChange={(ev) => setText(ev.target.value)} placeholder="Type your question for the clinic" aria-label="Your question" />
                <div className="est-actions"><button type="submit" className="op-btn">Send question</button><button type="button" className="op-btn op-btn-light" onClick={() => setAsking(null)}>Cancel</button></div>
              </form>
            ) : (
              <div className="est-actions">
                <button type="button" className="op-btn est-approve" onClick={() => answer(e.id, 'approved')}>Approve</button>
                <button type="button" className="op-btn op-btn-light" onClick={() => setAsking(e.id)}>Ask a question</button>
                <button type="button" className="op-link" onClick={() => answer(e.id, 'declined')}>Decline</button>
              </div>
            )
          )}
        </section>
      ))}
    </div>
  );
}
