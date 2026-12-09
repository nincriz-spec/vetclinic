// send-push: called by the database when a pet owner gets a new notification
// (booking confirmed, visit summary, invoice, reminder, medicine time).
// Sends it to every phone or browser where that owner turned notifications on.
//
// Secrets (set by setup-push.sh): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY,
// VAPID_SUBJECT, PUSH_HOOK_SECRET. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// are provided by Supabase.

import { importVapidKeys, sendPush } from './webpush.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
const SUPABASE_URL = env('SUPABASE_URL');
const SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY');

let vapidPromise: ReturnType<typeof importVapidKeys> | null = null;

async function db(path: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const secret = env('PUSH_HOOK_SECRET');
  if (!secret || req.headers.get('x-push-secret') !== secret) return new Response('Forbidden', { status: 403 });

  let msg: { notification_id?: string; user_id?: string; title?: string; body?: string; link?: string };
  try { msg = await req.json(); } catch { return new Response('Bad request', { status: 400 }); }
  if (!msg.user_id || !/^[0-9a-f-]{36}$/i.test(msg.user_id)) return new Response('Bad request', { status: 400 });

  vapidPromise ??= importVapidKeys(env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
  const keys = await vapidPromise;
  const vapid = { ...keys, subject: env('VAPID_SUBJECT') || 'mailto:hello@vetflow.app' };

  const res = await db(`push_subscriptions?select=id,endpoint,p256dh,auth&user_id=eq.${msg.user_id}`);
  if (!res.ok) return new Response(`Could not read subscriptions: ${res.status}`, { status: 500 });
  const subs: { id: string; endpoint: string; p256dh: string; auth: string }[] = await res.json();

  const payload = JSON.stringify({
    id: msg.notification_id ?? null,
    title: (msg.title ?? 'New update').slice(0, 120),
    body: (msg.body ?? '').slice(0, 300),
    link: msg.link ?? '/account',
  });

  const results = await Promise.all(subs.map(async (s) => {
    try {
      const status = await sendPush(s, payload, vapid);
      if (status === 404 || status === 410) {
        // The browser threw this subscription away (app removed, permission revoked).
        await db(`push_subscriptions?id=eq.${s.id}`, { method: 'DELETE' });
        return 'expired';
      }
      if (status >= 200 && status < 300) {
        await db(`push_subscriptions?id=eq.${s.id}`, { method: 'PATCH', body: JSON.stringify({ last_used_at: new Date().toISOString() }) });
        return 'sent';
      }
      console.error('push service answered', status, new URL(s.endpoint).host);
      return 'failed';
    } catch (e) {
      console.error('push failed', String(e));
      return 'failed';
    }
  }));

  return Response.json({
    subscriptions: subs.length,
    sent: results.filter((r) => r === 'sent').length,
    expired: results.filter((r) => r === 'expired').length,
    failed: results.filter((r) => r === 'failed').length,
  });
});
