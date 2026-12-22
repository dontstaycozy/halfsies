import type { StripStyle } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Formats a moment as seen on a clock `zone` minutes ahead of UTC. */
export function localMoment(time: number, zone: number, format: StripStyle['dateFormat'] = 'dot') {
  const d = new Date(time + zone * 60_000);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  const date = {
    dot: `${year}.${pad(month + 1)}.${pad(day)}`,
    dmy: `${day} ${MONTHS[month]} ${year}`,
    mdy: `${MONTHS[month]} ${day}, ${year}`,
  }[format];
  return {
    date,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    film: `'${pad(year % 100)} ${pad(month + 1)} ${pad(day)}`,
  };
}

export const localZone = () => -new Date().getTimezoneOffset();
