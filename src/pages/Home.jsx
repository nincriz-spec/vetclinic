import { Link } from 'react-router-dom';
import LiveStatus from '../components/LiveStatus.jsx';
import HappyPets from '../components/HappyPets.jsx';
import AgeCalculator from '../components/AgeCalculator.jsx';
import PetAvatar from '../components/PetAvatar.jsx';
import { AppShowcase, CallToAction, MapEmbed, ServiceList, Steps, usePageTitle, VetCards, VisitCard } from '../components/blocks.jsx';
import BookingBar from '../components/BookingBar.jsx';
import HeroScene from '../components/HeroScene.jsx';
import Icon from '../components/Icon.jsx';
import { clinic, site } from '../content/clinic.js';
import { openStatus } from '../utils/hours.js';

export default function Home() {
  usePageTitle();
  const status = openStatus();
  return (
    <>
      <section className="hero">
        <div className="hero-deco" aria-hidden="true">
          <span className="hero-blob hero-blob-a" />
          <span className="hero-blob hero-blob-b" />
          <span className="hero-ring" />
          <span className="hero-paw hero-paw-1"><Icon name="paw" size={22} /></span>
          <span className="hero-paw hero-paw-2"><Icon name="paw" size={16} /></span>
          <span className="hero-paw hero-paw-3"><Icon name="paw" size={18} /></span>
          <span className="hero-spark hero-spark-1" />
          <span className="hero-spark hero-spark-2" />
          <span className="hero-spark hero-spark-3" />
        </div>
        <div className="container hero-grid">
          <div className="hero-arch">
            <div className="arch">
              {clinic.heroImage
                ? <img src={clinic.heroImage} alt={clinic.heroImageAlt} />
                : <HeroScene />}
            </div>
            <span className="hero-friend hero-friend-a" aria-hidden="true"><PetAvatar pet={{ species: 'rabbit', name: 'Bun' }} size={78} /></span>
            <span className="hero-friend hero-friend-b" aria-hidden="true"><PetAvatar pet={{ species: 'bird', name: 'Kiwi' }} size={64} /></span>
            <span className={`sticker${status.open ? ' is-open' : ''}`}>
              <Icon name="paw" size={18} />
              <span>{status.label}</span>
            </span>
          </div>

          <div className="hero-copy">
            <span className="pill-eyebrow"><Icon name="paw" size={14} />{clinic.eyebrow}</span>
            <h1>{clinic.headline[0]} <span className="swash">{clinic.headline[1]}</span></h1>
            <p className="lead">{clinic.intro}</p>
            <div className="row-actions">
              <Link className="btn btn-primary btn-pill btn-lg" to="/appointment">
                Book appointment <span className="btn-badge" aria-hidden="true"><Icon name="chevron" size={16} /></span>
              </Link>
              <a className="btn btn-outline btn-pill btn-lg" href={`tel:${clinic.phoneHref}`}><Icon name="phone" size={18} />{clinic.phone}</a>
            </div>
            {site.accounts && <Link className="client-line" to="/login">
              <Icon name="user" size={18} />
              <span>Already a client? <strong>Log in to your account</strong></span>
              <Icon name="chevron" size={16} />
            </Link>}
            <BookingBar />
          </div>
        </div>

        <div className="container">
          <ul className="tag-row" aria-label="Quick links">
            {clinic.quickActions.map((q) => {
              const inner = (
                <>
                  <span className="tag-hole" aria-hidden="true" />
                  <Icon name={q.icon} size={18} />
                  <span>{q.label}</span>
                </>
              );
              return (
                <li key={q.label}>
                  {q.href === 'tel'
                    ? <a className="tag" href={`tel:${clinic.phoneHref}`}>{inner}</a>
                    : <Link className="tag" to={q.to}>{inner}</Link>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <LiveStatus />

      <section className="features" aria-label="Why choose us">
        <div className="container features-grid">
          {clinic.features.map((f) => (
            <div key={f.title} className="feature">
              <span className="feature-icon"><Icon name={f.icon} size={20} /></span>
              <div><h2>{f.title}</h2><p>{f.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Care for every <span className="swash">nose to tail.</span></h2>
            <Link to="/services" className="text-link">All services <Icon name="arrow" size={16} /></Link>
          </div>
          <ServiceList limit={6} />
          <p className="muted small note">{clinic.priceNote}</p>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <h2>Meet the vets who <span className="swash">spoil them.</span></h2>
            <Link to="/veterinarians" className="text-link">Meet the team <Icon name="arrow" size={16} /></Link>
          </div>
          <VetCards />
        </div>
      </section>

      <HappyPets />

      <AgeCalculator />

      {site.accounts && <AppShowcase />}

      <section className="section alt">
        <div className="container">
          <h2 className="section-title center">Booking is <span className="swash">a walk in the park.</span></h2>
          <Steps />
        </div>
      </section>

      <section className="section">
        <div className="container visit">
          <VisitCard />
          <MapEmbed />
        </div>
      </section>

      <CallToAction />
    </>
  );
}
