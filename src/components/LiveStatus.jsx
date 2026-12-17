import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { clinicLive } from '../utils/vetflow.js';
import { openStatus } from '../utils/hours.js';
import { useLang } from '../utils/lang.js';

/** Today at the clinic, live from CN: open or closed, how many are waiting, and about how long. */
export default function LiveStatus() {
  const [, t] = useLang();
  const [live, setLive] = useState(null);
  const [, tick] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => clinicLive().then((d) => { if (alive) setLive(d); });
    load();
    const id = setInterval(() => { load(); tick((n) => n + 1); }, 60000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  if (!live) return null;
  const status = live.closed_today ? { open: false, label: t('Closed today') } : openStatus();
  const waiting = live.waiting ?? 0;
  const mins = live.minutes_each ? Math.max(5, Math.round((waiting * live.minutes_each) / 5) * 5) : null;
  return (
    <section className="live" aria-label={t('Today at the clinic')}>
      <div className="container live-inner">
        <span className="live-title"><span className="live-dot" aria-hidden="true" />{t('Today at the clinic')}</span>
        <span className={`live-pill${status.open ? ' ok' : ''}`}><Icon name="clock" size={16} />{status.label}</span>
        {status.open && (
          <span className="live-pill"><Icon name="users" size={16} />
            {waiting === 0 ? t('No line right now') : <>{waiting} {waiting === 1 ? t('pet waiting') : t('pets waiting')}{mins && <> · {t('about')} {mins} min</>}</>}
          </span>
        )}
        {status.open && live.self_join
          ? <Link className="btn btn-primary btn-pill live-cta" to="/q">{t('Join the line from your phone')} <Icon name="arrow" size={16} /></Link>
          : <Link className="btn btn-primary btn-pill live-cta" to="/appointment">{t('Book a visit')} <Icon name="arrow" size={16} /></Link>}
      </div>
    </section>
  );
}
