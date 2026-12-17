import { site } from '../content/clinic.js';

/**
 * Send a booking request to the clinic's VETFLOW appointments inbox.
 * Uses the public (publishable) key: the database only allows this one
 * function for visitors, with limits against spam.
 */
export async function sendBookingRequest(form) {
  const res = await fetch(`${site.supabaseUrl}/rest/v1/rpc/submit_booking_request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: site.supabaseKey,
      ...(site.supabaseKey.startsWith('eyJ') ? { Authorization: `Bearer ${site.supabaseKey}` } : {}),
    },
    body: JSON.stringify({
      p_clinic_slug: site.clinicSlug,
      p_owner_name: form.ownerName.trim(),
      p_phone: form.phone.trim(),
      p_email: form.email.trim() || null,
      p_pet_name: form.petName.trim(),
      p_species: form.species,
      p_breed: form.breed.trim() || null,
      p_reason: form.reason,
      p_preferred_date: form.date,
      p_preferred_time: form.time,
      p_notes: form.notes.trim() || null,
      p_returning: form.returning === 'returning',
    }),
  });
  if (res.ok) return;
  let message = 'We couldn’t send your request. Please try again or call the clinic.';
  try {
    const body = await res.json();
    // Messages raised by the booking function are written for visitors.
    if (body?.message && res.status < 500 && !/permission|function|schema|JWT|api ?key/i.test(body.message)) message = body.message;
  } catch { /* not JSON */ }
  throw new Error(message);
}

/** Call a public (no sign-in) database function. */
async function publicRpc(fn, args) {
  const res = await fetch(`${site.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: site.supabaseKey,
      ...(site.supabaseKey.startsWith('eyJ') ? { Authorization: `Bearer ${site.supabaseKey}` } : {}),
    },
    body: JSON.stringify(args),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || 'Something went wrong. Please try again or see the front desk.');
  return body;
}

/** Join today's walk-in queue from the door QR. Returns { token, number }. */
export async function joinQueue({ ownerName, petName, phone, reason }) {
  const rows = await publicRpc('queue_join_public', {
    p_slug: site.clinicSlug, p_owner_name: ownerName, p_pet_name: petName || null, p_phone: phone || null, p_reason: reason || null,
  });
  return rows?.[0] ?? null;
}

/** Where a phone's queue ticket stands now. */
export async function queueTicket(token) {
  const rows = await publicRpc('queue_ticket', { p_token: token });
  return rows?.[0] ?? null;
}

/** What a finder sees after scanning a lost-pet tag. */
export async function foundPet(code) {
  const rows = await publicRpc('found_pet', { p_code: code });
  return rows?.[0] ?? null;
}

/** Which vets work which weekdays, and upcoming closed days. */
export async function clinicCalendar() {
  if (!site.clinicSlug || !site.supabaseUrl) return null;
  try { return await publicRpc('public_clinic_calendar', { p_slug: site.clinicSlug }); } catch { return null; }
}

/** Today at the clinic: waiting count, typical minutes per patient, pet of the week. */
export async function clinicLive() {
  if (!site.clinicSlug || !site.supabaseUrl) return null;
  try { return await publicRpc('public_clinic_live', { p_slug: site.clinicSlug }); } catch { return null; }
}
/** Average rating (after 5 ratings) and comments owners agreed to share. */
export async function publicRatings() {
  if (!site.clinicSlug || !site.supabaseUrl) return null;
  try { return await publicRpc('public_ratings', { p_slug: site.clinicSlug }); } catch { return null; }
}
