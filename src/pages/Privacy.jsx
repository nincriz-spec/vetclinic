import { PageHeader, usePageTitle } from '../components/blocks.jsx';
import { clinic } from '../content/clinic.js';

// A plain-language starting point. Have it reviewed for each real clinic
// before launch: the clinic is responsible for its own privacy notice.
export default function Privacy() {
  usePageTitle('Privacy policy');
  const p = clinic.privacy;
  return (
    <>
      <PageHeader title="Privacy policy">Last updated {p.updated}</PageHeader>
      <section className="section">
        <div className="container prose narrow">
          <p>{p.controller} respects your privacy and handles personal information in line with the Data Privacy Act of 2012 (Republic Act No. 10173).</p>
          <h2>What we collect</h2>
          <p>When you request an appointment, send a message or create a pet owner account, we collect your name, mobile number, email address, and information about your pet, such as its name, species, breed and the reason for the visit.</p>
          <h2>Why we use it</h2>
          <ul>
            <li>To arrange, confirm and remind you about your pet’s appointments.</li>
            <li>To keep your pet’s medical and vaccination records.</li>
            <li>To issue invoices and receipts for our services.</li>
            <li>To reply to your questions.</li>
          </ul>
          <p>We do not sell your information or use it for unrelated marketing.</p>
          <h2>Who handles it</h2>
          <p>Our appointment and records system is provided by VETFLOW, which stores the information securely on our behalf and only to provide that service. Access is limited to clinic staff who need it for your pet’s care.</p>
          <h2>How long we keep it</h2>
          <p>We keep pet records for as long as you are our client and as required by law, then delete or anonymise them.</p>
          <h2>Your rights</h2>
          <p>You may ask to see, correct or delete your personal information, or object to how we use it. Contact us at <a href={`mailto:${p.contactEmail}`}>{p.contactEmail}</a>. You may also contact the National Privacy Commission.</p>
        </div>
      </section>
    </>
  );
}
