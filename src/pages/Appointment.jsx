import { Navigate } from 'react-router-dom';
import { useAuth } from '../account/AuthContext.jsx';
import AppointmentForm from '../components/AppointmentForm.jsx';
import { HoursTable, PageHeader, Steps, usePageTitle } from '../components/blocks.jsx';
import Icon from '../components/Icon.jsx';
import { PortalLink } from '../components/Layout.jsx';
import { clinic, site } from '../content/clinic.js';

export default function Appointment() {
  usePageTitle('Request an appointment');
  const { user } = useAuth();
  // Signed-in clients book from their account, choosing one of their pets.
  if (user && site.accounts) return <Navigate to="/account/book" replace />;
  return (
    <>
      <PageHeader title="Pick a time," swash="we’ll do the rest." eyebrow="Book a visit">
        Tell us about your pet and when you’d like to come. We confirm your time, usually within the day.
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
              {site.accounts && <PortalLink className="text-link">Already a client? Log in to book faster</PortalLink>}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
