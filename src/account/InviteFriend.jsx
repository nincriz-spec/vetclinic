import { useEffect, useState } from 'react';
import { useLang } from '../utils/lang.js';
import { supabase } from '../lib/supabase.js';
import { clinic as content, site } from '../content/clinic.js';

/** "Invite a friend": a personal link to share. */
export default function InviteFriend() {
  const [, t] = useLang();
  const [code, setCode] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { supabase.rpc('my_referral_code', { p_slug: site.clinicSlug }).then(({ data }) => setCode(data ?? null)); }, []);
  if (!code) return null;
  const link = `${window.location.origin}/register?ref=${code}`;
  const text = `I take my pet to ${content.name}. Join with my link and we both get a treat from the clinic! ${link}`;
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: content.name, text });
      else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    } catch { /* cancelled */ }
  }
  return (
    <section className="op-card invite-card">
      <span className="invite-gift" aria-hidden="true">🎁</span>
      <div>
        <h2>{t('Invite a friend')}</h2>
        <p className="muted small">{t('Share your link. When a friend joins, you both get a treat from the clinic (ask the front desk for details).')}</p>
        <button type="button" className="op-btn" onClick={share}>{copied ? t('Link copied ✓') : t('Share my link')}</button>
      </div>
    </section>
  );
}
