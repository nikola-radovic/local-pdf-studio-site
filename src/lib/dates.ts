/** `2026-12-09` becomes `9 December 2026`, read as a calendar day with no time zone shift. */
export function formatDay(isoDay: string): string {
  const [year, month, day] = isoDay.split('-').map(Number);
  if (!year || !month || !day) throw new Error(`Not a YYYY-MM-DD day: "${isoDay}"`);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
