import { useState } from 'react';
import PetAvatar, { petTone } from './PetAvatar.jsx';
import { ageLabel, SPECIES_LABEL } from '../utils/booking.js';
import { clinic } from '../content/clinic.js';

const SEX = { female: 'Female', male: 'Male' };

function shortDay(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** A short ID number made from the pet's record, e.g. 3F9A-21C7. */
export function petNumber(id = '') {
  const h = id.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `${h.slice(0, 4)}-${h.slice(4)}`;
}

/**
 * The pet's ID card: photo, name, birthday, sex and more on the front.
 * Tap it to flip: the back says who to call if the pet is ever lost.
 */
export default function PetIdCard({ pet, owner, action = null }) {
  const [back, setBack] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const sex = SEX[pet.sex] ? `${SEX[pet.sex]}${pet.neutered ? (pet.sex === 'female' ? ', spayed' : ', neutered') : ''}` : '—';
  const kind = [pet.breed, SPECIES_LABEL[pet.species]].filter(Boolean).join(' · ');

  function onMove(e) {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -8, y: ((e.clientX - r.left) / r.width - 0.5) * 10 });
  }

  return (
    <div className="pid-wrap">
      <button type="button" className={`pid${back ? ' flipped' : ''}`}
        style={{ '--pet-tone': petTone(pet.name), '--rx': `${tilt.x}deg`, '--ry': `${tilt.y}deg` }}
        onPointerMove={onMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        onClick={() => setBack((b) => !b)}
        aria-label={back ? `${pet.name}'s ID card, back. Tap to see the front.` : `${pet.name}'s ID card. Tap to see the back.`}>
        <span className="pid-inner">
          <span className="pid-face pid-front">
            <span className="pid-band"><span>{clinic.name}</span><span>Pet ID</span></span>
            <span className="pid-main">
              <span className="pid-photo"><PetAvatar pet={pet} size={104} /></span>
              <span className="pid-fields">
                <span className="pid-name">{pet.name}</span>
                <span className="pid-kind">{kind || '—'}</span>
                <span className="pid-grid">
                  <span><small>Birthday</small>{pet.birth_date ? shortDay(pet.birth_date) : '—'}</span>
                  <span><small>Age</small>{pet.birth_date ? ageLabel(pet.birth_date) : '—'}</span>
                  <span><small>Sex</small>{sex}</span>
                  <span><small>Colour</small>{pet.color || '—'}</span>
                </span>
              </span>
            </span>
            <span className="pid-foot">
              <span><small>Owner</small>{owner?.full_name ?? '—'}</span>
              <span className="pid-no"><small>ID no.</small>{petNumber(pet.id)}</span>
            </span>
            <span className="pid-shine" aria-hidden="true" />
            <svg className="pid-water" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="10" ry="8.5" /><ellipse cx="9" cy="15" rx="4.2" ry="5.2" /><ellipse cx="16.5" cy="9" rx="4.2" ry="5.4" /><ellipse cx="24" cy="9" rx="4.2" ry="5.4" /><ellipse cx="31" cy="15" rx="4.2" ry="5.2" /></svg>
          </span>

          <span className="pid-face pid-back">
            <span className="pid-band"><span>If I’m lost</span><span>{pet.name}</span></span>
            <span className="pid-lost">
              <span className="pid-lost-msg">Hi! I’m {pet.name}. Please call my family:</span>
              <span className="pid-call"><small>{owner?.full_name ?? 'Owner'}</small>{owner?.phone || 'No phone saved'}</span>
              <span className="pid-call"><small>{clinic.name}</small>{clinic.phone || '—'}</span>
            </span>
            <span className="pid-foot">
              <span><small>Microchip</small>{pet.microchip || 'None recorded'}</span>
              <span><small>Allergies</small>{pet.allergies || 'None known'}</span>
            </span>
          </span>
        </span>
      </button>
      <div className="pid-under"><p className="pid-hint">Tap the card to flip it</p>{action}</div>
    </div>
  );
}
