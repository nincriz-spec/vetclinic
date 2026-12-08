import { useState } from 'react';
import { Link } from 'react-router-dom';
import { clinic, site } from '../content/clinic.js';
import Icon from './Icon.jsx';

const empty = { name: '', contact: '', message: '', consent: false, website: '' };

export default function ContactForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    setErrors({ ...errors, [key]: undefined });
  };

  function submit(ev) {
    ev.preventDefault();
    if (form.website) return; // spam trap
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your name.';
    if (form.contact.trim().length < 6) e.contact = 'Enter a mobile number or email so we can reply.';
    if (form.message.trim().length < 5) e.message = 'Write your question or message.';
    if (!form.consent) e.consent = 'Please agree so we can reply to you.';
    setErrors(e);
    if (Object.keys(e).length) { document.getElementById(`ct-${Object.keys(e)[0]}`)?.focus(); return; }
    if (!site.demo) {
      // Live site: open the visitor's email app with the message addressed to the clinic.
      const body = `${form.message.trim()}\n\n${form.name.trim()}\n${form.contact.trim()}`;
      window.location.href = `mailto:${clinic.email}?subject=${encodeURIComponent(`Website message from ${form.name.trim()}`)}&body=${encodeURIComponent(body)}`;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="form-card done" role="status">
        <span className="done-icon"><Icon name="check" size={28} /></span>
        <h2>{site.demo ? 'Message received' : 'Almost there'}</h2>
        <p>{site.demo ? <>Thank you. {clinic.shortName} will reply to {form.contact} soon.</> : <>Your email app should open with the message ready. Press send there, or call us on {clinic.phone}.</>}</p>
        {site.demo && site.formMode === 'display' && <p className="demo-note">Demo website: this message was not sent.</p>}
        <div className="row-actions"><button type="button" className="btn btn-outline" onClick={() => { setForm(empty); setSent(false); }}>Send another message</button></div>
      </div>
    );
  }

  const field = (key) => ({ id: `ct-${key}`, 'aria-invalid': errors[key] ? 'true' : undefined, 'aria-describedby': errors[key] ? `ct-${key}-err` : undefined });
  const err = (key) => errors[key] && <span className="field-err" id={`ct-${key}-err`}>{errors[key]}</span>;

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <h2>Send us a message</h2>
      <div className="grid-2">
        <label className="field"><span>Your name</span><input {...field('name')} autoComplete="name" value={form.name} onChange={set('name')} />{err('name')}</label>
        <label className="field"><span>Mobile or email</span><input {...field('contact')} value={form.contact} onChange={set('contact')} />{err('contact')}</label>
      </div>
      <label className="field"><span>Message</span><textarea {...field('message')} rows={4} value={form.message} onChange={set('message')} />{err('message')}</label>
      <label className="hp" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
      <label className="check">
        <input {...field('consent')} type="checkbox" checked={form.consent} onChange={set('consent')} />
        <span>I agree that {clinic.name} may use my details to reply, as described in the <Link to="/privacy">privacy policy</Link>.</span>
      </label>
      {err('consent')}
      <div className="form-foot"><button className="btn btn-primary">Send message</button></div>
    </form>
  );
}
