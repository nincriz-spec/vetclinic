import { CallToAction, PageHeader, usePageTitle } from '../components/blocks.jsx';
import Icon from '../components/Icon.jsx';
import { clinic } from '../content/clinic.js';

export default function About() {
  usePageTitle('About us');
  return (
    <>
      <PageHeader title="Small clinic," swash="big hearts." eyebrow="About us">{clinic.about.story[0]}</PageHeader>
      <section className="section">
        <div className="container about">
          <div className="prose">
            {clinic.about.story.slice(1).map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            <h2>What you can expect</h2>
            <div className="values">
              {clinic.about.values.map((v) => <div key={v.title}><h3>{v.title}</h3><p>{v.text}</p></div>)}
            </div>
          </div>
          <aside className="facilities">
            <h2>Our facilities</h2>
            <ul>
              {clinic.about.facilities.map((f) => <li key={f}><Icon name="check" size={18} />{f}</li>)}
            </ul>
          </aside>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
