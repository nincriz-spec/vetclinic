import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { foundPet } from '../utils/vetflow.js';

const EMOJI = { dog: '🐶', cat: '🐱', rabbit: '🐰', bird: '🐦', hamster: '🐹', other: '🐾' };

/** /found/:code: what someone sees after scanning a lost pet's collar tag. */
export default function FoundPet() {
  const { code } = useParams();
  const [p, setP] = useState(undefined);
  const [shared, setShared] = useState('');

  useEffect(() => { foundPet(code).then(setP).catch(() => setP(null)); }, [code]);

  async function shareSpot() {
    setShared('');
    if (!navigator.geolocation) { setShared('Your phone can’t share its location here.'); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const link = `https://maps.google.com/?q=${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
      const text = `I found ${p.pet_name} here: ${link}`;
      try {
        if (navigator.share) await navigator.share({ title: `Found ${p.pet_name}`, text });
        else { await navigator.clipboard.writeText(text); setShared('Location copied. Paste it in a message to the number above.'); }
      } catch { /* cancelled */ }
    }, () => setShared('Location is turned off. You can tell them where you are when you call.'));
  }

  if (p === undefined) return <section className="section found"><div className="container found-card"><p className="muted">Loading…</p></div></section>;
  if (!p) {
    return (
      <section className="section found">
        <div className="container found-card">
          <h1>This tag isn’t active</h1>
          <p>Thank you for helping! Please take the pet to the nearest vet clinic so they can check for a microchip.</p>
        </div>
      </section>
    );
  }
  const tel = (p.contact_phone || '').replace(/[^\d+]/g, '');
  return (
    <section className="section found">
      <div className="container found-card">
        <p className="found-clinic">{p.clinic_name} · Pet ID</p>
        <div className="found-pet" aria-hidden="true">{EMOJI[p.species] ?? '🐾'}</div>
        <h1>Hi! I’m {p.pet_name}.</h1>
        <p className="found-lead">If you found me, please call my {p.contact_is_owner ? 'family' : 'vet clinic, who will contact my family'}. I may be scared, so please be gentle.</p>
        {p.note && <p className="found-note">“{p.note}”</p>}
        {tel ? <a className="found-call" href={`tel:${tel}`}>📞 Call {p.contact_is_owner ? 'my family' : p.clinic_name}</a> : <p className="muted">Please take me to {p.clinic_name}.</p>}
        <button type="button" className="found-share" onClick={shareSpot}>📍 Share where you found me</button>
        {shared && <p className="muted small">{shared}</p>}
        {p.allergies && <p className="found-allergy">Allergic to {p.allergies.replace(/^allergic to /i, '')}. Please don’t give me any medicine.</p>}
        <p className="muted small found-privacy">Thank you for helping a lost pet get home. 💛</p>
      </div>
    </section>
  );
}
