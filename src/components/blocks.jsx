import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { clinic } from '../content/clinic.js';
import { clinicDay, hoursFor, peso, rangeLabel } from '../utils/hours.js';
import Icon, { serviceIcon } from './Icon.jsx';

/** Sets the browser tab title for a page. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${clinic.name}` : `${clinic.name} · ${clinic.tagline}`;
  }, [title]);
}

export function PageHeader({ title, children }) {
  return (
    <section className="page-head">
      <div className="container">
        <h1>{title}</h1>
        {children && <p className="lead">{children}</p>}
      </div>
    </section>
  );
}

export function ServiceList({ limit }) {
  const list = limit ? clinic.services.slice(0, limit) : clinic.services;
  return (
    <div className="services">
      {list.map((s) => (
        <article key={s.name} className="service">
          <Icon name={serviceIcon(s.name)} size={22} className="service-icon" />
          <div className="service-top">
            <h3>{s.name}</h3>
            {s.price != null && <span className="price">from {peso(s.price)}</span>}
          </div>
          <p>{s.text}</p>
        </article>
      ))}
    </div>
  );
}

export function VetCards() {
  return (
    <div className="vets">
      {clinic.vets.map((v) => (
        <article key={v.name} className="vet">
          {v.photo
            ? <img className="vet-photo" src={v.photo} alt={v.name} width="64" height="64" />
            : <span className="vet-avatar" aria-hidden="true">{v.initials}</span>}
          <div>
            <h3>{v.name}</h3>
            <p>{v.focus}</p>
            <p className="muted small">{v.days}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function HoursTable() {
  const todays = hoursFor(clinicDay());
  return (
    <table className="hours">
      <caption className="sr-only">Opening hours</caption>
      <tbody>
        {clinic.hours.map((h) => (
          <tr key={h.label} className={h === todays ? 'today' : ''}>
            <th scope="row">{h.label}</th>
            <td>{rangeLabel(h)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Steps() {
  return (
    <ol className="steps">
      {clinic.bookingSteps.map((s) => (
        <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
      ))}
    </ol>
  );
}

export function MapEmbed() {
  const q = encodeURIComponent(clinic.address.mapQuery);
  return (
    <div className="map">
      <iframe
        title={`Map to ${clinic.name}`}
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a className="map-link" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">
        Open in Google Maps <Icon name="arrow" size={16} />
      </a>
    </div>
  );
}

export function CallToAction() {
  return (
    <section className="cta">
      <div className="container cta-inner">
        <div>
          <h2>Book your pet’s next visit</h2>
          <p>Send a request now and the front desk will confirm your time.</p>
        </div>
        <div className="cta-actions">
          <Link className="btn btn-light" to="/appointment">Request appointment</Link>
          <a className="btn btn-ghost-light" href={`tel:${clinic.phoneHref}`}><Icon name="phone" size={18} />{clinic.phone}</a>
        </div>
      </div>
    </section>
  );
}
