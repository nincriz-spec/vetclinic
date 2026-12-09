import { CallToAction, PageHeader, ServiceList, usePageTitle } from '../components/blocks.jsx';
import { clinic } from '../content/clinic.js';

export default function Services() {
  usePageTitle('Services');
  return (
    <>
      <PageHeader title="Services and starting prices" eyebrow="Services">{clinic.priceNote}</PageHeader>
      <section className="section">
        <div className="container"><ServiceList /></div>
      </section>
      <CallToAction />
    </>
  );
}
