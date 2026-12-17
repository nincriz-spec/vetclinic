import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import PetAvatar from './PetAvatar.jsx';
import { clinicLive, publicRatings } from '../utils/vetflow.js';
import { useLang } from '../utils/lang.js';

/** Pet of the week (set in CN) and the rating badge from real visits. Shows only what exists. */
export default function HappyPets() {
  const [, t] = useLang();
  const [spot, setSpot] = useState(null);
  const [rate, setRate] = useState(null);
  useEffect(() => {
    clinicLive().then((d) => setSpot(d?.spotlight ?? null));
    publicRatings().then((d) => setRate(d?.average ? d : null));
  }, []);
  if (!spot && !rate) return null;
  const stars = rate ? Math.round(rate.average) : 0;
  return (
    <section className="section happy">
      <div className="container">
        <h2 className="section-title center">{t('Happy pets,')} <span className="swash">{t('happy humans.')}</span></h2>
        <div className={`happy-grid${spot && rate ? '' : ' one'}`}>
          {spot && (
            <article className="potw">
              <span className="potw-label"><Icon name="paw" size={14} />{t('Pet of the week')}</span>
              <div className="potw-body">
                <span className="potw-blob"><PetAvatar pet={{ species: spot.species || 'dog', name: spot.name }} size={120} /></span>
                <div>
                  <h3>{spot.name}</h3>
                  {spot.message && <p>“{spot.message}”</p>}
                </div>
              </div>
            </article>
          )}
          {rate && (
            <article className="rating-card">
              <div className="rating-top">
                <strong>{Number(rate.average).toFixed(1)}</strong>
                <span className="rating-stars" aria-label={`${rate.average} ${t('out of 5 stars')}`}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
                <span className="rating-count">{t('from')} {rate.count} {t('rated visits')}</span>
              </div>
              {rate.comments?.length > 0 && (
                <ul className="rating-quotes">
                  {rate.comments.slice(0, 3).map((c, i) => (
                    <li key={i}>
                      <span className="rq-pet"><PetAvatar pet={{ species: c.species || 'dog', name: c.pet }} size={40} /></span>
                      <p>“{c.comment}” <span>· {c.pet}’s family</span></p>
                    </li>
                  ))}
                </ul>
              )}
              <Link className="rating-link" to="/appointment">{t('Book a visit')} <Icon name="arrow" size={15} /></Link>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
