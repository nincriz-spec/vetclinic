import { Link } from 'react-router-dom';
import { CallToAction, HoursTable, MapEmbed, ServiceList, Steps, usePageTitle, VetCards } from '../components/blocks.jsx';
import HeroArt from '../components/HeroArt.jsx';
import Icon from '../components/Icon.jsx';
import { PortalLink } from '../components/Layout.jsx';
import { clinic } from '../content/clinic.js';
import { rangeLabel } from '../utils/hours.js';

export default function Home() {
  usePageTitle();
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <h1>{clinic.tagline}</h1>
            <p className="lead">{clinic.intro}</p>
            <div className="row-actions">
              <Link className="btn btn-primary btn-lg" to="/appointment">Request an appointment</Link>
              <PortalLink className="btn btn-outline btn-lg" />
            </div>
            <ul className="hero-facts">
              <li><Icon name="clock" size={18} />{clinic.hours[0].label}, {rangeLabel(clinic.hours[0])}</li>
              <li><Icon name="phone" size={18} /><a href={`tel:${clinic.phoneHref}`}>{clinic.phone}</a></li>
              <li><Icon name="pin" size={18} />{clinic.address.line2}</li>
            </ul>
          </div>
          <HeroArt />
        </div>
      </section>

      <section className="band">
        <div className="container highlights">
          {clinic.highlights.map((h) => (
            <div key={h.title} className="highlight"><h2>{h.title}</h2><p>{h.text}</p></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Services and starting prices</h2>
            <Link to="/services" className="text-link">All services <Icon name="arrow" size={16} /></Link>
          </div>
          <ServiceList limit={6} />
          <p className="muted small note">{clinic.priceNote}</p>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <h2>Our veterinarians</h2>
            <Link to="/veterinarians" className="text-link">Meet the team <Icon name="arrow" size={16} /></Link>
          </div>
          <VetCards />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">How booking works</h2>
          <Steps />
        </div>
      </section>

      <section className="section alt">
        <div className="container visit">
          <div>
            <h2 className="section-title">Visit us</h2>
            <p className="address">{clinic.address.line1}<br />{clinic.address.line2}</p>
            <HoursTable />
            <p className="muted small">{clinic.emergencyNote}</p>
          </div>
          <MapEmbed />
        </div>
      </section>

      <CallToAction />
    </>
  );
}
