import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../account/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import Icon from './Icon.jsx';

/**
 * Shows new updates from the clinic the moment they arrive, with a short
 * chime, while the website is open. (When it is closed, phone
 * notifications take over: see utils/push.js and public/sw.js.)
 */

let audio = null;
function unlockAudio() {
  if (audio) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) audio = new Ctx();
}
function chime() {
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const now = audio.currentTime;
  [[880, 0], [1320, 0.14]].forEach(([freq, at]) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(0.25, now + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.35);
    osc.connect(gain).connect(audio.destination);
    osc.start(now + at);
    osc.stop(now + at + 0.4);
  });
  navigator.vibrate?.([120, 60, 120]);
}

function toPath(link) {
  if (!link) return '/account';
  return link.startsWith('/') ? link : `/account/${link}`;
}

export default function LiveAlerts() {
  const { user } = useAuth();
  const [toasts, setToasts] = useState([]);
  const seen = useRef(new Set());

  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => { window.removeEventListener('pointerdown', unlockAudio); window.removeEventListener('keydown', unlockAudio); };
  }, []);

  const show = useCallback(async (n) => {
    const key = n.id || `${n.title}|${n.body}`;
    if (seen.current.has(key)) return;
    seen.current.add(key);
    window.dispatchEvent(new CustomEvent('vetflow:notification', { detail: n }));

    if (document.visibilityState === 'visible') {
      setToasts((t) => [...t.slice(-2), { key, title: n.title, body: n.body, link: toPath(n.link) }]);
      chime();
      setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 9000);
      return;
    }
    // Page open in the background without phone notifications: show one anyway.
    if ('Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      const hasPush = reg && await reg.pushManager?.getSubscription();
      if (reg && !hasPush) {
        reg.showNotification(n.title || 'New update', {
          body: n.body || '', icon: '/icons/icon-192.png', badge: '/icons/badge-96.png',
          tag: n.id || undefined, vibrate: [200, 100, 200], data: { url: toPath(n.link) },
        });
      }
    }
  }, []);

  // New rows in this owner's notifications, live.
  useEffect(() => {
    if (!user || !supabase) return undefined;
    const channel = supabase
      .channel(`owner-notifications-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        (payload) => show(payload.new))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, show]);

  // A phone notification that arrived while the website is in front.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    const onMsg = (e) => { if (e.data?.type === 'vetflow-push') show(e.data.notification); };
    navigator.serviceWorker.addEventListener('message', onMsg);
    return () => navigator.serviceWorker.removeEventListener('message', onMsg);
  }, [show]);

  if (!toasts.length) return null;
  return (
    <div className="live-alerts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.key} className="live-alert">
          <span className="live-alert-icon" aria-hidden="true"><Icon name="paw" size={18} /></span>
          <div className="live-alert-text">
            <strong>{t.title}</strong>
            {t.body && <span>{t.body}</span>}
            <Link to={t.link} onClick={() => setToasts((x) => x.filter((y) => y.key !== t.key))}>View</Link>
          </div>
          <button type="button" className="live-alert-close" aria-label="Dismiss"
            onClick={() => setToasts((x) => x.filter((y) => y.key !== t.key))}>
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
