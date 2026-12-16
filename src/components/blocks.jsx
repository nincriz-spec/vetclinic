import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { clinic } from '../content/clinic.js';
import { clinicDay, hoursFor, openStatus, peso, rangeLabel } from '../utils/hours.js';
import Icon, { serviceIcon } from './Icon.jsx';
import PetAvatar from './PetAvatar.jsx';
import { useState } from 'react';

/** Sets the browser tab title for a page. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${clinic.name}` : `${clinic.name} · ${clinic.tagline}`;
  }, [title]);
}

const PEEK = [
  { species: 'hamster', name: 'Mani' }, { species: 'dog', name: 'Bruno' }, { species: 'cat', name: 'Tala' },
  { species: 'rabbit', name: 'Bun' }, { species: 'bird', name: 'Kiwi' },
];

/** Inner page banner: bone label, breadcrumb, title, and pets peeking over a ginger arch. */
export function PageHeader({ title, swash, eyebrow, children }) {
  return (
    <section className="page-head page-banner">
      <div className="page-head-deco" aria-hidden="true">
        <span className="pb-paw"><Icon name="paw" size={64} /></span>
        <span className="pb-dot pb-dot-a" /><span className="pb-dot pb-dot-b" /><span className="pb-dot pb-dot-c" />
      </div>
      <div className="container pb-inner">
        <span className="bone-label">{eyebrow ?? title}</span>
        <nav className="pb-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{eyebrow ?? title}</span></nav>
        <h1>{title}{swash && <> <span className="swash">{swash}</span></>}</h1>
        {children && <p className="lead">{children}</p>}
      </div>
      <div className="pb-peek" aria-hidden="true">
        <div className="pb-arch" />
        <div className="pb-pets">
          {PEEK.map((p, i) => <span key={p.name} className="pb-pet" style={{ animationDelay: `${-i * 0.7}s` }}><PetAvatar pet={p} size={i === 2 ? 150 : 124} /></span>)}
        </div>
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
          {s.bookable !== false && (
            <Link className="service-book" to={`/appointment?reason=${encodeURIComponent(s.name)}`}>
              Book this <Icon name="arrow" size={15} />
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

/** Home page: services as a price list, one row each. */
export function ServiceIndex({ limit }) {
  const list = limit ? clinic.services.slice(0, limit) : clinic.services;
  return (
    <ul className="svc-index">
      {list.map((s) => (
        <li key={s.name} className="svc-row">
          <h3>{s.name}</h3>
          <p>{s.text}</p>
          <span className="svc-price">{s.price != null ? `from ${peso(s.price)}` : ''}</span>
          {s.bookable !== false
            ? <Link className="svc-book" to={`/appointment?reason=${encodeURIComponent(s.name)}`} aria-label={`Book ${s.name}`}>Book</Link>
            : <span />}
        </li>
      ))}
    </ul>
  );
}

export function VetCards() {
  return (
    <div className="vets">
      {clinic.vets.map((v) => (
        <article key={v.name} className="vet">
          <div className="vet-ring">
            {v.photo
              ? <img className="vet-photo" src={v.photo} alt={v.name} width="120" height="120" />
              : <span className="vet-avatar" aria-hidden="true"><Icon name="stethoscope" size={22} /><b>{v.initials}</b></span>}
            <span className="vet-ring-paw" aria-hidden="true"><Icon name="paw" size={30} /></span>
          </div>
          <h3>{v.name}</h3>
          <span className="vet-role">Veterinarian</span>
          <p>{v.focus}</p>
          <div className="vet-foot">
            <span className="vet-days"><Icon name="calendar" size={15} />{v.days}</span>
            <Link className="vet-book" to="/appointment">Book <Icon name="arrow" size={15} /></Link>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Questions owners ask: topic buttons and answers that open one at a time. */
export function Faq() {
  const topics = clinic.faqs ?? [];
  const [t, setT] = useState(0);
  const [open, setOpen] = useState(0);
  if (!topics.length) return null;
  const items = topics[t].items;
  return (
    <div className="faq">
      <div className="faq-topics" role="tablist" aria-label="Question topics">
        {topics.map((x, i) => (
          <button key={x.topic} type="button" role="tab" aria-selected={i === t} className={i === t ? 'on' : ''}
            onClick={() => { setT(i); setOpen(0); }}>{x.topic}</button>
        ))}
      </div>
      <div className="faq-list" role="tabpanel">
        {items.map((it, i) => {
          const isOpen = i === open;
          return (
            <div key={it.q} className={`faq-item${isOpen ? ' open' : ''}`}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                <span>{it.q}</span><span className="faq-sign" aria-hidden="true">{isOpen ? '–' : '+'}</span>
              </button>
              {isOpen && <p>{it.a}</p>}
            </div>
          );
        })}
      </div>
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

const STEP_ICONS = ['calendar', 'check', 'shield', 'paw'];

export function Steps() {
  return (
    <ol className="steps">
      {clinic.bookingSteps.map((s, i) => (
        <li key={s.title}>
          <span className="step-icon" aria-hidden="true"><Icon name={STEP_ICONS[i % STEP_ICONS.length]} size={24} /><b>{i + 1}</b></span>
          <h3>{s.title}</h3><p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Opening hours card with a live "open now" badge. */
export function VisitCard() {
  const status = openStatus();
  return (
    <div className="visit-card">
      <div className="visit-card-head">
        <h2 className="section-title">Come <span className="swash">say hi.</span></h2>
        <span className={`open-badge${status.open ? ' is-open' : ''}`}><span className="dot" aria-hidden="true" />{status.label}</span>
      </div>
      <p className="address"><Icon name="pin" size={18} /><span>{clinic.address.line1}<br />{clinic.address.line2}</span></p>
      <HoursTable />
      <div className="visit-contacts">
        <a href={`tel:${clinic.phoneHref}`}><Icon name="phone" size={16} />{clinic.phone}</a>
        <a href={`mailto:${clinic.email}`}><Icon name="mail" size={16} />{clinic.email}</a>
      </div>
      <p className="muted small">{clinic.emergencyNote}</p>
    </div>
  );
}

export function MapEmbed() {
  const q = encodeURIComponent(clinic.address.mapQuery);
  return (
    <div className="map map-card">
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
      <div className="cta-deco" aria-hidden="true">
        <span className="cta-paw cta-paw-1"><Icon name="paw" size={40} /></span>
        <span className="cta-paw cta-paw-2"><Icon name="paw" size={26} /></span>
        <span className="cta-paw cta-paw-3"><Icon name="paw" size={32} /></span>
      </div>
      <div className="container cta-inner">
        <div>
          <span className="cta-kicker"><Icon name="sparkle" size={16} />Takes less than a minute</span>
          <h2>Ready for a <span className="swash">happy visit?</span></h2>
          <p>Send a request now and the front desk will confirm your time.</p>
        </div>
        <div className="cta-actions">
          <Link className="btn btn-light btn-pill btn-lg" to="/appointment">Request appointment <Icon name="arrow" size={18} /></Link>
          <a className="btn btn-ghost-light btn-pill btn-lg" href={`tel:${clinic.phoneHref}`}><Icon name="phone" size={18} />{clinic.phone}</a>
        </div>
      </div>
    </section>
  );
}

/** "Your pet's health in your pocket": shows what owners get in their account. */
export function AppShowcase() {
  const points = [
    { icon: 'calendar', tone: 'peach', title: 'Book in seconds', text: 'Pick your pet, the service and a time. We confirm it for you.' },
    { icon: 'file', tone: 'mint', title: 'Records and vaccines', text: 'Visit summaries, lab results and vaccine due dates, always with you.' },
    { icon: 'bell', tone: 'sky', title: 'Reminders that ping', text: 'Medicine times, vaccines due and booking updates on your phone.' },
    { icon: 'receipt', tone: 'butter', title: 'Invoices and receipts', text: 'Every bill and receipt, ready to view or print.' },
  ];
  return (
    <section className="section app-show">
      <div className="container app-show-grid">
        <div className="app-show-copy">
          <span className="pill-eyebrow"><Icon name="sparkle" size={14} />Free for every client</span>
          <h2>Your pet’s health, <span className="swash">in your pocket.</span></h2>
          <p className="lead">Create a free account and keep everything about your pets in one place, on any phone. Add it to your home screen and it works like an app.</p>
          <ul className="app-points">
            {points.map((p) => (
              <li key={p.title}>
                <span className={`tile tile-${p.tone}`}><Icon name={p.icon} size={20} /></span>
                <div><strong>{p.title}</strong><span>{p.text}</span></div>
              </li>
            ))}
          </ul>
          <div className="row-actions">
            <Link className="btn btn-primary btn-pill btn-lg" to="/register">Create free account <Icon name="arrow" size={18} /></Link>
            <Link className="btn btn-outline btn-pill btn-lg" to="/login">Log in</Link>
          </div>
        </div>

        <div className="phone-wrap" aria-hidden="true">
          <div className="phone">
            <div className="phone-notch" />
            <div className="ph-screen">
              <div className="ph-hello">
                <div><small>Good morning,</small><strong>Ana 👋</strong></div>
                <span className="ph-bell"><Icon name="bell" size={14} /><i /></span>
              </div>
              <div className="ph-banner">
                <div><em>Happy pets, brighter lives ♡</em><b>Because they deserve the best</b><span className="ph-btn">Book a visit →</span></div>
                <span className="ph-pets"><span className="ph-dog" /><span className="ph-cat" /></span>
              </div>
              <div className="ph-quick">
                {[['calendar', 'peach', 'Book'], ['paw', 'mint', 'Pets'], ['pill', 'sky', 'Meds'], ['receipt', 'butter', 'Bills']].map(([ic, t, l]) => (
                  <span key={l}><i className={`tile tile-${t}`}><Icon name={ic} size={14} /></i>{l}</span>
                ))}
              </div>
              <div className="ph-label">Upcoming for Mochi</div>
              <div className="ph-row"><i className="tile tile-peach"><Icon name="syringe" size={14} /></i><div><b>Vaccination</b><small>Fri, 10:00 am</small></div><span className="ph-chip good">Confirmed</span></div>
              <div className="ph-row"><i className="tile tile-sky"><Icon name="pill" size={14} /></i><div><b>Amoxicillin</b><small>Bruno · 8:00 pm</small></div><span className="ph-chip warn">Today</span></div>
              <div className="ph-nav">
                <Icon name="home" size={15} /><Icon name="paw" size={15} /><span className="ph-plus"><Icon name="plus" size={15} /></span><Icon name="clock" size={15} /><Icon name="receipt" size={15} />
              </div>
            </div>
          </div>
          <div className="float-note note-a"><span className="tile tile-mint"><Icon name="bell" size={16} /></span><div><b>Time for Bruno’s medicine</b><small>Amoxicillin · 250 mg</small></div></div>
          <div className="float-note note-b"><span className="tile tile-peach"><Icon name="check" size={16} /></span><div><b>Visit confirmed</b><small>Mochi · Fri 10:00 am</small></div></div>
        </div>
      </div>
    </section>
  );
}
