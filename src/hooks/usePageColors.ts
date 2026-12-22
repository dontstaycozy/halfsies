import { useEffect } from 'react';
import { useBooth } from '@/booth/store';
import { brightness } from '@/lib/strip/color';

/** Dark ink sits on the page, so very dark strip colours fall back to lilac there. */
const readable = (color: string) => (brightness(color) < 0.4 ? '#e4d0f5' : color);

/** The page wears the same two colours as the strip. */
export function usePageColors() {
  const left = useBooth((s) => s.style.colorLeft);
  const right = useBooth((s) => (s.style.colorMode === 'half' ? s.style.colorRight : s.style.colorLeft));
  useEffect(() => {
    document.documentElement.style.setProperty('--left', readable(left));
    document.documentElement.style.setProperty('--right', readable(right));
  }, [left, right]);
}
