/**
 * Which season decoration shows today. Each switches itself on and off by date.
 *   christmas: Dec 1 to Dec 30 (snow, Santa hats)
 *   newyear:   Dec 31 to Jan 2 (confetti)
 *   valentine: Feb 7 to Feb 14 (hearts)
 *   halloween: Oct 24 to Oct 31 (falling leaves and little bats)
 * Add ?season=christmas (or another name, or none) to any page address to preview one.
 */
export function currentSeason(now = new Date()) {
  try {
    const forced = new URLSearchParams(window.location.search).get('season');
    if (forced) return forced === 'none' ? null : forced;
  } catch { /* ignore */ }
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if ((m === 12 && d === 31) || (m === 1 && d <= 2)) return 'newyear';
  if (m === 12) return 'christmas';
  if (m === 2 && d >= 7 && d <= 14) return 'valentine';
  if (m === 10 && d >= 24) return 'halloween';
  return null;
}

export const SEASON_GREETING = {
  christmas: (name) => `Merry Christmas from all of us at ${name}! 🎄`,
  newyear: (name) => `Happy New Year from ${name}! 🎉`,
  valentine: () => 'Happy Valentine’s! Show your pet some extra love today 💛',
  halloween: () => 'Happy Halloween! Keep chocolate and candy away from curious pets 🎃',
};
