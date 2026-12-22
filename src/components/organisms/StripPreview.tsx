import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBooth } from '@/booth/store';
import { PaintedCanvas } from '@/components/atoms';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import { buddyShots } from '@/lib/strip/buddies';
import { paintStrip } from '@/lib/strip/paint';
import styles from './StripPreview.module.css';

/** The strip so far. The bunny and bear stand in for cuts that aren't taken yet. */
export function StripPreview() {
  const { style, shots, me, them } = useBooth(
    useShallow((s) => ({ style: s.style, shots: s.shots, me: s.me, them: s.them })),
  );
  const fontVersion = useCanvasFont(style.caption);
  const paint = useCallback(
    (c: CanvasRenderingContext2D) => {
      void fontVersion;
      c.scale(0.25, 0.25);
      const zone = me?.zone ?? 0;
      paintStrip(c, {
        style: { ...style, layout: 'strip' },
        shots: shots.map((pair, i) => ({ ...buddyShots()[i], ...pair })),
        stickers: [],
        takenAt: Date.now(),
        zones: { L: zone, R: them?.zone ?? zone },
      });
    },
    [style, shots, me, them, fontVersion],
  );
  return (
    <PaintedCanvas
      className={styles.preview}
      width={300}
      height={900}
      paint={paint}
      role="img"
      aria-label="Preview of your strip"
    />
  );
}
