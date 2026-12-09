import ContactForm from '../components/ContactForm.jsx';
import { HoursTable, MapEmbed, PageHeader, usePageTitle } from '../components/blocks.jsx';
import Icon from '../components/Icon.jsx';
import { clinic } from '../content/clinic.js';

export default function Contact() {
  usePageTitle('Contact');
  return (
    <>
      <PageHeader title="Contact and directions" eyebrow="Contact">Call, text or message us, or drop by during opening hours.</PageHeader>
      <section className="section">
        <div className="container contact">
          <div className="contact-info">
            <ul className="contact-list">
              <li><Icon name="phone" /><div><strong>Call or text</strong><a href={`tel:${clinic.phoneHref}`}>{clinic.phone}</a></div></li>
              <li><Icon name="mail" /><div><strong>Email</strong><a href={`mailto:${clinic.email}`}>{clinic.email}</a></div></li>
              <li><Icon name="pin" /><div><strong>Address</strong><span>{clinic.address.line1}, {clinic.address.line2}</span></div></li>
              {clinic.messenger && <li><Icon name="mail" /><div><strong>Messenger</strong><a href={clinic.messenger}>Message us</a></div></li>}
            </ul>
            <h2>Opening hours</h2>
            <HoursTable />
            <p className="muted small">{clinic.emergencyNote}</p>
          </div>
          <ContactForm />
        </div>
        <div className="container"><MapEmbed /></div>
      </section>
    </>
  );
}
