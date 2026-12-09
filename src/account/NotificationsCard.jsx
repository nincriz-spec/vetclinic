import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { clinic as content } from '../content/clinic.js';
import {
  canInstall, disablePush, enablePush, getPushState, isIOS, isStandalone,
  onInstallChange, promptInstall, resyncPush, sendTestNotification,
} from '../utils/push.js';

/** "Get reminders on your phone": install the app and turn on notifications. */
export default function NotificationsCard() {
  const [state, setState] = useState(null);
  const [installable, setInstallable] = useState(canInstall());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    getPushState().then(setState);
    resyncPush();
    return onInstallChange(() => setInstallable(canInstall()));
  }, []);

  async function run(fn, done) {
    setBusy(true); setErr(''); setMsg('');
    try { await fn(); if (done) setMsg(done); } catch (e) { setErr(e.message || 'Something went wrong. Please try again.'); }
    setBusy(false);
    setState(await getPushState());
  }

  if (state === null || state === 'unsupported') return null;

  const installBtn = installable && !isStandalone() && (
    <button type="button" className="btn btn-outline btn-pill" onClick={() => promptInstall()}>
      <Icon name="paw" size={16} />Add {content.shortName} to home screen
    </button>
  );

  if (state === 'on') {
    return (
      <div className="notif-on">
        <span className="notif-dot" aria-hidden="true" />
        <span><strong>Phone notifications are on</strong> for this device.</span>
        <button type="button" className="op-link" disabled={busy}
          onClick={() => run(sendTestNotification, 'Test sent. It should arrive in a few seconds.')}>Send a test</button>
        <button type="button" className="op-link muted" disabled={busy} onClick={() => run(disablePush)}>Turn off</button>
        {installBtn}
        {msg && <span className="notif-msg">{msg}</span>}
        {err && <span className="field-err" role="alert">{err}</span>}
      </div>
    );
  }

  return (
    <section className="notif-card">
      <span className="notif-bell" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
      </span>
      <div className="notif-body">
        <h2>Get reminders on your phone</h2>
        <p>We’ll let you know when a visit is confirmed, a record or invoice is ready, a vaccine is due, and when it’s time for your pet’s medicine.</p>

        {state === 'off' && (
          <div className="notif-actions">
            <button type="button" className="btn btn-primary btn-pill" disabled={busy}
              onClick={() => run(enablePush, 'Done! You’ll get notifications on this device.')}>
              {busy ? 'Turning on…' : 'Turn on notifications'}
            </button>
            {installBtn}
          </div>
        )}

        {state === 'ios-install' && (
          <ol className="notif-steps">
            <li>Tap the <strong>Share</strong> button <span aria-hidden="true">⎙</span> at the bottom of Safari.</li>
            <li>Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
            <li>Open <strong>{content.shortName}</strong> from your home screen and tap <strong>Turn on notifications</strong> here.</li>
          </ol>
        )}

        {state === 'denied' && (
          <p className="notif-note">Notifications are blocked for this website. Open your browser’s settings for this site, allow <strong>Notifications</strong>, then reload this page.</p>
        )}

        {state === 'not-configured' && (
          <div className="notif-actions">
            {installBtn || (!isStandalone() && (
              <p className="notif-note">{isIOS() ? 'In Safari, tap Share → Add to Home Screen' : 'In your browser menu, tap Add to Home screen'} to keep {content.shortName} on your phone.</p>
            ))}
            <p className="notif-note">While this page is open, new updates appear straight away with a chime.</p>
          </div>
        )}

        {msg && <p className="notif-msg">{msg}</p>}
        {err && <p className="field-err" role="alert">{err}</p>}
      </div>
    </section>
  );
}
