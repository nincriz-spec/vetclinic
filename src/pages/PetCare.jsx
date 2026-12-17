import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import AgeCalculator from '../components/AgeCalculator.jsx';
import { CallToAction, PageHeader, usePageTitle } from '../components/blocks.jsx';
import { clinic } from '../content/clinic.js';

/** Pet care corner: short guides, the age calculator and a nudge to book. */
export default function PetCare() {
  usePageTitle('Pet care');
  const [open, setOpen] = useState(null);
  return (
    <>
      <PageHeader title="Little tips," swash="big difference." eyebrow="Pet care">
        Simple guides from our vets for everyday pet care. For anything worrying, call us; we are happy to help.
      </PageHeader>

      <section className="section">
        <div className="container">
          <div className="guides">
            {clinic.careGuides.map((g, i) => {
              const isOpen = open === i;
              return (
                <article key={g.title} className={`guide${isOpen ? ' open' : ''}`}>
                  <span className="guide-icon"><Icon name={g.icon} size={22} /></span>
                  <h2>{g.title}</h2>
                  <p className="guide-sum">{g.summary}</p>
                  {isOpen && <ul className="guide-points">{g.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                  <button type="button" className="guide-more" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                    {isOpen ? 'Show less' : 'Read the tips'} <Icon name="chevron" size={16} />
                  </button>
                </article>
              );
            })}
          </div>
          <p className="guides-note"><Icon name="stethoscope" size={16} /> These are general tips, not a diagnosis. Every pet is different, so ask your vet about yours. <Link to="/appointment">Book a check-up</Link></p>
        </div>
      </section>

      <AgeCalculator />

      <CallToAction />
    </>
  );
}
