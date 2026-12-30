import { useEffect } from 'react';
import { useBooth } from '@/booth/store';
import { brightness } from '@/lib/strip/color';

/**
 * Dark ink sits on the page, so dark strip colours become a pale tint of themselves there.
 * Black has no tint worth having and turns lilac.
 */
function readable(color: string) {
  if (brightness(color) >= 0.4) return color;
  const channels = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
  if (Math.max(...channels) - Math.min(...channels) < 24) return '#e4d0f5';
  return `rgb(${channels.map((n) => Math.round(255 - (255 - n) * 0.35)).join(' ')})`;
}

/** The page wears the same two colours as the strip. */
export function usePageColors() {
  const left = useBooth((s) => s.style.colorLeft);
  const right = useBooth((s) => (s.style.colorMode === 'half' ? s.style.colorRight : s.style.colorLeft));
  useEffect(() => {
    document.documentElement.style.setProperty('--left', readable(left));
    document.documentElement.style.setProperty('--right', readable(right));
  }, [left, right]);
}
