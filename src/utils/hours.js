import { clinic } from '../content/clinic.js';

const TZ = 'Asia/Manila';

// Current day (0–6) and minutes since midnight in the clinic's time zone,
// whatever time zone the visitor's phone is set to.
function nowInClinic(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Today's weekday (0–6) at the clinic. */
export function clinicDay(date = new Date()) {
  return nowInClinic(date).day;
}

export function hoursFor(day) {
  return clinic.hours.find((h) => h.days.includes(day));
}

export function rangeLabel(h) {
  return h?.open ? `${formatTime(h.open)} – ${formatTime(h.close)}` : 'Closed';
}

/** { open: boolean, label: 'Open today · 9:00 am – 6:00 pm' | 'Closed now · opens Mon 9:00 am' } */
export function openStatus(date = new Date()) {
  const { day, minutes } = nowInClinic(date);
  const today = hoursFor(day);
  if (today?.open && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, label: `Open now · until ${formatTime(today.close)}` };
  }
  if (today?.open && minutes < toMinutes(today.open)) {
    return { open: false, label: `Opens today at ${formatTime(today.open)}` };
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = (day + i) % 7;
    const h = hoursFor(d);
    if (h?.open) {
      const name = i === 1 ? 'tomorrow' : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d];
      return { open: false, label: `Closed now · opens ${name} at ${formatTime(h.open)}` };
    }
  }
  return { open: false, label: 'Closed' };
}

export function peso(n) {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n);
}
