export function peso(amount) {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(Number(amount) || 0);
}

export function greeting(date = new Date()) {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' }).format(date));
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** "Today", "in 3 days", "2 days overdue" for a YYYY-MM-DD date, with a tone for its chip. */
export function dueIn(date, today) {
  const days = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
  if (days === 0) return { label: 'Today', tone: 'warn' };
  if (days === 1) return { label: 'Tomorrow', tone: 'warn' };
  if (days < 0) return { label: `${-days} day${days === -1 ? '' : 's'} overdue`, tone: 'bad' };
  return { label: `in ${days} days`, tone: days <= 7 ? 'warn' : 'good' };
}
