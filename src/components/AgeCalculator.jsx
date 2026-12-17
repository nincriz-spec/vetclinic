import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import PetAvatar from './PetAvatar.jsx';
import { useLang } from '../utils/lang.js';

// A common rough guide: the first year counts as about 15 human years, the second about 9,
// then each year adds about 4 (cats, small dogs) up to 5.5 (large dogs).
const PER_YEAR = { small: 4, medium: 4.5, large: 5.5, cat: 4 };
const SENIOR_AT = { small: 10, medium: 8, large: 7, cat: 11 };

export function humanYears(age, kind) {
  if (age <= 1) return Math.round(15 * age);
  if (age <= 2) return Math.round(15 + 9 * (age - 1));
  return Math.round(24 + (age - 2) * PER_YEAR[kind]);
}

/** "How old is your pet in human years?" with a care tip for that stage and a Book button. */
export default function AgeCalculator() {
  const [, t] = useLang();
  const [species, setSpecies] = useState('dog');
  const [size, setSize] = useState('medium');
  const [age, setAge] = useState(6);
  const kind = species === 'cat' ? 'cat' : size;
  const years = humanYears(age, kind);
  const stage = age < 1 ? 'young' : age >= SENIOR_AT[kind] ? 'senior' : 'adult';
  const tip = {
    young: { text: t('Baby years: vaccines, deworming and the first check-ups set them up for life.'), cta: t('Book a first check-up') },
    adult: { text: t('Prime of life: a yearly check-up, vaccines and dental care keep that tail wagging.'), cta: t('Book a yearly check-up') },
    senior: { text: t('Golden years: check-ups twice a year help us catch changes early.'), cta: t('Book a senior check-up') },
  }[stage];
  return (
    <section className="section agecalc-wrap">
      <div className="container agecalc">
        <div className="agecalc-pet" aria-hidden="true">
          <span className="agecalc-blob"><PetAvatar pet={{ species, name: species }} size={170} /></span>
        </div>
        <div className="agecalc-body">
          <h2>{t('How old is your pet')} <span className="swash">{t('in human years?')}</span></h2>
          <div className="agecalc-controls">
            <div className="seg" role="group" aria-label={t('Pet type')}>
              {['dog', 'cat'].map((s) => <button key={s} type="button" aria-pressed={species === s} onClick={() => setSpecies(s)}>{s === 'dog' ? t('Dog') : t('Cat')}</button>)}
            </div>
            {species === 'dog' && (
              <div className="seg" role="group" aria-label={t('Size')}>
                {[['small', t('Small')], ['medium', t('Medium')], ['large', t('Large')]].map(([k, l]) => <button key={k} type="button" aria-pressed={size === k} onClick={() => setSize(k)}>{l}</button>)}
              </div>
            )}
          </div>
          <label className="agecalc-age">
            <span>{t('Age')}: <strong>{age < 1 ? `${Math.round(age * 12)} ${t('months')}` : `${age} ${age === 1 ? t('year') : t('years')}`}</strong></span>
            <input type="range" min="0.25" max="22" step="0.25" value={age} onChange={(e) => setAge(Number(e.target.value))} />
          </label>
          <p className="agecalc-result" aria-live="polite"><span>≈ {years}</span> {t('human years')}</p>
          <p className="agecalc-tip">{tip.text}</p>
          <Link className="btn btn-primary btn-pill" to="/appointment">{tip.cta} <Icon name="arrow" size={16} /></Link>
          <p className="agecalc-note">{t('A rough guide. Every pet ages a little differently.')}</p>
        </div>
      </div>
    </section>
  );
}
