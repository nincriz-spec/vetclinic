import { useEffect, useState } from 'react';
import { useLang } from '../utils/lang.js';
import { supabase } from '../lib/supabase.js';

/** After a visit: "How was Bruno's visit?" with five stars. */
export default function RateVisit({ customerId }) {
  const [, t] = useLang();
  const [c, setC] = useState(null);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [share, setShare] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    (async () => {
      const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
      const { data } = await supabase.from('consultations').select('id, visit_date, reason, pets!inner(name, customer_id)').eq('pets.customer_id', customerId).eq('status', 'final').gte('visit_date', since).order('visit_date', { ascending: false }).limit(5);
      if (!data?.length) return;
      const { data: rated } = await supabase.from('visit_ratings').select('consultation_id').in('consultation_id', data.map((x) => x.id));
      const seen = new Set((rated ?? []).map((r) => r.consultation_id));
      let skipped = [];
      try { skipped = JSON.parse(localStorage.getItem('cn-rate-skip') || '[]'); } catch { /* ignore */ }
      setC(data.find((x) => !seen.has(x.id) && !skipped.includes(x.id)) ?? null);
    })();
  }, [customerId]);
  if (!c) return null;
  async function send() {
    setError('');
    const { error: err } = await supabase.rpc('rate_visit', { p_consultation_id: c.id, p_stars: stars, p_comment: comment, p_share: share && Boolean(comment.trim()) });
    if (err) setError(err.message); else setDone(true);
  }
  function skip() {
    try { const s = JSON.parse(localStorage.getItem('cn-rate-skip') || '[]'); localStorage.setItem('cn-rate-skip', JSON.stringify([...s, c.id])); } catch { /* ignore */ }
    setC(null);
  }
  if (done) return <section className="op-card rate-card"><p className="rate-thanks">{t('Thank you for your feedback! 💛')}</p></section>;
  return (
    <section className="op-card rate-card">
      <h2>{t('How was {name}’s visit?', { name: c.pets.name })}</h2>
      <div className="rate-stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={stars === n} aria-label={`${n} star${n === 1 ? '' : 's'}`} className={n <= stars ? 'on' : ''} onClick={() => setStars(n)}>★</button>
        ))}
      </div>
      {stars > 0 && (
        <>
          <textarea rows={2} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} placeholder={t('Anything you’d like to tell the clinic? (optional)')} aria-label="Comment" />
          {comment.trim() && (
            <label className="check rate-share">
              <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
              <span>{t('Show my comment on the clinic website, with my pet’s name')}</span>
            </label>
          )}
          {error && <p className="form-error">{error}</p>}
          <div className="est-actions"><button type="button" className="op-btn" onClick={send}>{t('Send')}</button></div>
        </>
      )}
      <button type="button" className="op-link rate-skip" onClick={skip}>{t('Not now')}</button>
    </section>
  );
}
