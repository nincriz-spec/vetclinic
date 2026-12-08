import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Spinner as Loading } from './AccountLayout.jsx';
import PetForm from '../components/PetForm.jsx';
import { supabase } from '../lib/supabase.js';
import { ageLabel, SPECIES_LABEL } from '../utils/booking.js';

export default function AccountPets() {
  const { clinic, customerId } = useOutletContext();
  const [pets, setPets] = useState(null);
  const [editing, setEditing] = useState(null); // 'new' | pet
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('pets').select('*').eq('customer_id', customerId).eq('is_active', true).order('name');
    setPets(data ?? []);
    if (data && data.length === 0) setEditing('new');
  }, [customerId]);
  useEffect(() => { load(); }, [load]);

  if (!pets) return <Loading />;

  return (
    <div className="op-page">
      <div className="op-section-head">
        <h1 className="op-title">My pets</h1>
        {!editing && <button type="button" className="op-btn op-btn-sm" onClick={() => setEditing('new')}>Add a pet</button>}
      </div>
      {notice && <p className="form-success" role="status">{notice}</p>}

      {editing && (
        <section className="op-card">
          <h2>{editing === 'new' ? (pets.length ? 'Add another pet' : 'Tell us about your pet') : `Edit ${editing.name}`}</h2>
          <PetForm clinicId={clinic.id} customerId={customerId} pet={editing === 'new' ? null : editing} compact
            onCancel={pets.length ? () => setEditing(null) : undefined}
            onSaved={(p) => { setEditing(null); setNotice(`${p.name} is saved.`); load(); }} />
        </section>
      )}

      <div className="op-pet-list">
        {pets.map((p) => (
          <article key={p.id} className="op-card op-pet-card">
            <span className="op-pet-badge" aria-hidden="true">{p.name.slice(0, 1)}</span>
            <Link to={`/account/pets/${p.id}`} className="op-pet-info">
              <h2>{p.name} <span aria-hidden="true">›</span></h2>
              <p>{[SPECIES_LABEL[p.species], p.breed, p.sex !== 'unknown' && (p.sex === 'female' ? 'Female' : 'Male'), ageLabel(p.birth_date), p.weight_kg && `${Number(p.weight_kg)} kg`].filter(Boolean).join(' · ')}</p>
              {p.allergies && <p className="op-alert">Allergies: {p.allergies}</p>}
              <span className="op-link small">Health, medicines and visits</span>
            </Link>
            <div className="op-pet-actions">
              <button type="button" className="op-btn op-btn-light op-btn-sm" onClick={() => setEditing(p)}>Edit</button>
              <Link className="op-btn op-btn-sm" to={`/account/book?pet=${p.id}`}>Book</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
