import { CallToAction, PageHeader, usePageTitle, VetCards } from '../components/blocks.jsx';
import { clinic } from '../content/clinic.js';

export default function Veterinarians() {
  usePageTitle('Veterinarians');
  return (
    <>
      <PageHeader title="Our veterinarians" eyebrow="Veterinarians">
        {clinic.vets.length} veterinarians, each with their own focus. Ask for a particular vet when you book.
      </PageHeader>
      <section className="section">
        <div className="container"><VetCards /></div>
      </section>
      <CallToAction />
    </>
  );
}
