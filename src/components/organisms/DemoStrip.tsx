import { useCallback } from 'react';
import { PaintedCanvas } from '@/components/atoms';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { buddyShots } from '@/lib/strip/buddies';
import { stripGeometry } from '@/lib/strip/geometry';
import { paintStrip } from '@/lib/strip/paint';
import { DEFAULT_STYLE } from '@/lib/strip/style';
import type { Sticker, StripStyle } from '@/lib/strip/types';
import styles from './DemoStrip.module.css';

const SCALE = 0.5;
const STICKERS: Sticker[] = [
  { id: '1', kind: 'bow', x: 0.12, y: 0.024, scale: 2.5, rotation: -0.25 },
  { id: '2', kind: 'plane', x: 0.87, y: 0.862, scale: 1.9, rotation: 0.1 },
];

/** The sample strip on the front page. */
export function DemoStrip() {
  const small = useMediaQuery('(max-width: 760px)');
  const fontVersion = useCanvasFont();
  const layout: StripStyle['layout'] = small ? 'grid' : 'strip';
  const { width, height } = stripGeometry(layout);
  const paint = useCallback(
    (c: CanvasRenderingContext2D) => {
      void fontVersion;
      c.scale(SCALE, SCALE);
      paintStrip(c, {
        style: {
          ...DEFAULT_STYLE,
          layout,
          colorLeft: small ? '#ffffff' : '#ffedb3',
          colorRight: small ? '#ffffff' : '#e4d0f5',
          caption: 'your half, my half',
          dateMode: 'both',
          placeLeft: 'Seoul',
          placeRight: 'Lisbon',
        },
        shots: buddyShots(),
        stickers: small ? [] : STICKERS,
        takenAt: Date.UTC(2026, 1, 14, 5, 20),
        zones: { L: 540, R: 0 },
      });
    },
    [small, layout, fontVersion],
  );
  return (
    <PaintedCanvas
      className={styles.demo}
      width={width * SCALE}
      height={height * SCALE}
      paint={paint}
      role="img"
      aria-label="Sample photo strip: a bunny in daytime and a bear at night, each filling one half of four photos"
    />
  );
}
