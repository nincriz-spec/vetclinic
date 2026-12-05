import AppointmentForm from '../components/AppointmentForm.jsx';
import { HoursTable, PageHeader, Steps, usePageTitle } from '../components/blocks.jsx';
import Icon from '../components/Icon.jsx';
import { PortalLink } from '../components/Layout.jsx';
import { clinic } from '../content/clinic.js';

export default function Appointment() {
  usePageTitle('Request an appointment');
  return (
    <>
      <PageHeader title="Request an appointment">
        Tell us about your pet and when you’d like to come. The front desk confirms your time, usually within the day.
      </PageHeader>
      <section className="section">
        <div className="container booking">
          <AppointmentForm />
          <aside className="booking-side">
            <div className="side-card">
              <h2>Need it sooner?</h2>
              <p>Call or text the clinic for same-day visits.</p>
              <a className="btn btn-outline" href={`tel:${clinic.phoneHref}`}><Icon name="phone" size={18} />{clinic.phone}</a>
            </div>
            <div className="side-card">
              <h2>Opening hours</h2>
              <HoursTable />
            </div>
            <div className="side-card">
              <h2>How it works</h2>
              <Steps />
              <PortalLink className="text-link">Already a client? Log in to your portal</PortalLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
