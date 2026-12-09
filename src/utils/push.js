// Phone notifications and "install the app" for the clinic website.
import { site } from '../content/clinic.js';
import { supabase } from '../lib/supabase.js';

let installEvent = null;
const installListeners = new Set();
const tellInstall = () => installListeners.forEach((f) => f());

/** Called once from main.jsx. */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; tellInstall(); });
  window.addEventListener('appinstalled', () => { installEvent = null; tellInstall(); });
  const go = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}

export const canInstall = () => Boolean(installEvent);
export function onInstallChange(f) { installListeners.add(f); return () => installListeners.delete(f); }
export async function promptInstall() {
  if (!installEvent) return false;
  installEvent.prompt();
  const { outcome } = await installEvent.userChoice;
  installEvent = null;
  tellInstall();
  return outcome === 'accepted';
}

export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const pushConfigured = () => Boolean(site.vapidPublicKey);
export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

function keyBytes(b64url) {
  const pad = '='.repeat((4 - (b64url.length % 4)) % 4);
  const raw = atob((b64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function currentSubscription() {
  const reg = await navigator.serviceWorker.getRegistration();
  return reg ? reg.pushManager.getSubscription() : null;
}

/**
 * 'unsupported'    this browser can't do it
 * 'ios-install'    iPhone/iPad: add to Home Screen first
 * 'not-configured' push isn't set up for this website yet
 * 'denied'         the owner blocked notifications for this site
 * 'off' | 'on'
 */
export async function getPushState() {
  if (!pushSupported()) return isIOS() && !isStandalone() ? 'ios-install' : 'unsupported';
  if (!pushConfigured()) return 'not-configured';
  if (Notification.permission === 'denied') return 'denied';
  const sub = await currentSubscription();
  return sub && Notification.permission === 'granted' ? 'on' : 'off';
}

async function saveSubscription(sub) {
  const j = sub.toJSON();
  const { error } = await supabase.rpc('save_push_subscription', {
    p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
    p_user_agent: navigator.userAgent.slice(0, 300),
  });
  if (error) throw new Error(error.message);
}

/** Ask permission, subscribe this device and save it to the owner's account. */
export async function enablePush() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(permission === 'denied'
      ? 'Notifications are blocked for this website. Allow them in your browser’s site settings, then try again.'
      : 'Notifications were not turned on.');
  }
  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  const options = { userVisibleOnly: true, applicationServerKey: keyBytes(site.vapidPublicKey) };
  let sub = await reg.pushManager.getSubscription();
  try {
    if (!sub) sub = await reg.pushManager.subscribe(options);
  } catch {
    // An old subscription made with a different key: replace it.
    if (sub) await sub.unsubscribe();
    sub = await reg.pushManager.subscribe(options);
  }
  await saveSubscription(sub);
}

/** Keep the device linked to whoever is signed in (call after sign-in). */
export async function resyncPush() {
  if (!pushSupported() || !pushConfigured() || Notification.permission !== 'granted') return;
  const sub = await currentSubscription();
  if (sub) await saveSubscription(sub).catch(() => {});
}

export async function disablePush() {
  const sub = await currentSubscription();
  if (!sub) return;
  await supabase.rpc('delete_push_subscription', { p_endpoint: sub.endpoint });
  await sub.unsubscribe();
}

export async function sendTestNotification() {
  const { error } = await supabase.rpc('send_test_notification');
  if (error) throw new Error(error.message);
}

/** Before signing out: stop this device getting the next owner's… or this owner's messages. */
export async function forgetDeviceOnSignOut() {
  if (!pushSupported()) return;
  const sub = await currentSubscription().catch(() => null);
  if (sub) await supabase.rpc('delete_push_subscription', { p_endpoint: sub.endpoint }).catch(() => {});
}
