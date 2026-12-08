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
