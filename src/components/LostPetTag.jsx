import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import QrCode from './QrCode.jsx';

/**
 * Lost-pet QR tag in the owner's account: make the tag, choose what finders
 * see, and print it to put on the collar.
 */
export default function LostPetTag({ pet, ownerPhone, onSaved }) {
  const [code, setCode] = useState(pet.tag_code ?? null);
  const [showMine, setShowMine] = useState(Boolean(pet.finder_phone));
  const [phone, setPhone] = useState(pet.finder_phone ?? ownerPhone ?? '');
  const [note, setNote] = useState(pet.finder_note ?? '');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const url = code ? `${window.location.origin}/found/${code}` : '';

  async function make() {
    setBusy(true); setMsg('');
    const { data, error } = await supabase.rpc('pet_tag', { p_pet_id: pet.id });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setCode(data);
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true); setMsg('');
    const { error } = await supabase.from('pets').update({ finder_phone: showMine ? phone.trim() || null : null, finder_note: note.trim() || null }).eq('id', pet.id);
    setBusy(false);
    setMsg(error ? error.message : 'Saved. 🐾');
    if (!error) onSaved?.();
  }
  function print() {
    document.body.classList.add('printing-tags');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-tags'), 500);
  }

  return (
    <section className="op-card lost-tag">
      <div className="lost-tag-head">
        <span className="lost-tag-icon" aria-hidden="true">🏷️</span>
        <div><h2>Lost-pet QR tag</h2><p className="muted small">If {pet.name} ever gets lost, anyone who finds them can scan the tag and call you. They never see your name or address.</p></div>
      </div>
      {!code ? (
        <button type="button" className="op-btn" onClick={make} disabled={busy}>{busy ? 'Making the tag…' : `Make ${pet.name}’s tag`}</button>
      ) : (
        <div className="lost-tag-body">
          <div className="lost-tag-qr"><QrCode text={url} size={128} /><a href={url} target="_blank" rel="noopener noreferrer" className="small">See what finders see</a></div>
          <form onSubmit={save} className="lost-tag-form">
            <label className="check-row"><input type="checkbox" checked={showMine} onChange={(e) => setShowMine(e.target.checked)} /> Show my mobile number to finders</label>
            {showMine
              ? <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0917 123 4567" aria-label="Number finders can call" />
              : <p className="muted small">Finders will call the clinic instead, and the clinic will contact you.</p>}
            <input className="input" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="Short note, e.g. Very friendly, loves treats" aria-label="Note for finders" />
            {msg && <p className="small" role="status">{msg}</p>}
            <div className="lost-tag-actions">
              <button type="submit" className="op-btn op-btn-light" disabled={busy}>Save</button>
              <button type="button" className="op-btn" onClick={print}>Print tags</button>
            </div>
          </form>
        </div>
      )}
      {code && (
        <div className="tag-print-sheet" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div className="print-tag" key={i}><QrCode text={url} size={100} /><strong>{pet.name}</strong><span>If found, scan me</span></div>
          ))}
        </div>
      )}
    </section>
  );
}
