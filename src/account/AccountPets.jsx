import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { Spinner as Loading } from './AccountLayout.jsx';
import Icon from '../components/Icon.jsx';
import PetAvatar, { petTone } from '../components/PetAvatar.jsx';
import PetForm from '../components/PetForm.jsx';
import { supabase } from '../lib/supabase.js';
import { ageLabel, SPECIES_LABEL } from '../utils/booking.js';

export function petChips(p) {
  return [
    p.sex !== 'unknown' && { icon: p.sex === 'female' ? '♀' : '♂', text: p.sex === 'female' ? 'Female' : 'Male' },
    p.birth_date && { icon: <Icon name="calendar" size={14} />, text: ageLabel(p.birth_date) },
    p.weight_kg && { icon: <Icon name="scale" size={14} />, text: `${Number(p.weight_kg)} kg` },
  ].filter(Boolean);
}

/** My pets: pick a pet from the strip, see its card and jump to its records. */
export default function AccountPets() {
  const { clinic, customerId } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const [pets, setPets] = useState(null);
  const [editing, setEditing] = useState(params.get('add') ? 'new' : null); // 'new' | pet
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('pets').select('*').eq('customer_id', customerId).eq('is_active', true).order('name');
    setPets(data ?? []);
    if (data && data.length === 0) setEditing('new');
  }, [customerId]);
  useEffect(() => { load(); }, [load]);

  if (!pets) return <Loading />;
  const selected = pets.find((p) => p.id === params.get('pet')) ?? pets[0];
  const choose = (id) => { setEditing(null); setNotice(''); setParams({ pet: id }, { replace: true }); };

  const menu = selected ? [
    { label: 'Health records', sub: 'Visit summaries, vaccinations, lab results', icon: 'file', tone: 'mint', to: `/account/pets/${selected.id}?tab=health` },
    { label: 'Medicines', sub: 'Today’s doses and current medicines', icon: 'pill', tone: 'sky', to: `/account/pets/${selected.id}?tab=medicines` },
    { label: 'Appointments', sub: 'Upcoming and past visits', icon: 'calendar', tone: 'peach', to: `/account/pets/${selected.id}?tab=visits` },
    { label: 'Care reminders', sub: 'Vaccines and follow-ups coming due', icon: 'bell', tone: 'lilac', to: `/account/pets/${selected.id}` },
  ] : [];

  return (
    <div className="op-page">
      <div className="op-section-head">
        <h1 className="op-title">My pets</h1>
        {!editing && <button type="button" className="add-pet-btn" onClick={() => setEditing('new')}><Icon name="plus" size={18} />Add pet</button>}
      </div>
      {notice && <p className="form-success" role="status">{notice}</p>}

      {pets.length > 0 && (
        <div className="pet-strip" role="tablist" aria-label="Choose a pet">
          {pets.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={selected?.id === p.id}
              className={`pet-strip-item${selected?.id === p.id ? ' active' : ''}`} onClick={() => choose(p.id)}>
              <PetAvatar pet={p} size={68} ring />
              <strong>{p.name}</strong>
              <small>{SPECIES_LABEL[p.species]}</small>
            </button>
          ))}
          <button type="button" className="pet-strip-item" onClick={() => setEditing('new')}>
            <span className="pet-add" aria-hidden="true"><Icon name="plus" size={24} /></span>
            <strong>Add pet</strong>
          </button>
        </div>
      )}

      {editing && (
        <section className="op-card">
          <h2>{editing === 'new' ? (pets.length ? 'Add another pet' : 'Tell us about your pet') : `Edit ${editing.name}`}</h2>
          <PetForm clinicId={clinic.id} customerId={customerId} pet={editing === 'new' ? null : editing} compact
            onCancel={pets.length ? () => setEditing(null) : undefined}
            onSaved={(p) => { setEditing(null); setNotice(`${p.name} is saved.`); load().then(() => setParams({ pet: p.id }, { replace: true })); }} />
        </section>
      )}

      {selected && !editing && (
        <>
          <section className="pet-hero" style={{ '--pet-tone': petTone(selected.name) }}>
            <div className="pet-hero-art"><PetAvatar pet={selected} size={150} /></div>
            <button type="button" className="pet-hero-edit" onClick={() => setEditing(selected)}><Icon name="edit" size={15} />Edit</button>
            <div className="pet-hero-body">
              <h2>{selected.name}</h2>
              <p>{[selected.breed, SPECIES_LABEL[selected.species]].filter(Boolean).join(' · ')}</p>
              <div className="pet-chips">
                {petChips(selected).map((c) => <span key={c.text} className="pet-chip">{c.icon}{c.text}</span>)}
              </div>
              {selected.allergies && <p className="op-alert">Allergies: {selected.allergies}</p>}
            </div>
          </section>

          <nav className="pet-menu" aria-label={`${selected.name}’s records`}>
            {menu.map((m) => (
              <Link key={m.label} to={m.to} className="pet-menu-item">
                <span className={`tile tile-${m.tone}`}><Icon name={m.icon} size={20} /></span>
                <div><strong>{m.label}</strong><small>{m.sub}</small></div>
                <Icon name="chevron" size={18} />
              </Link>
            ))}
          </nav>

          <Link to={`/account/book?pet=${selected.id}`} className="cta-wide">Book an appointment for {selected.name} <Icon name="arrow" size={18} /></Link>
        </>
      )}
    </div>
  );
}
