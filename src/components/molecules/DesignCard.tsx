import { useCallback } from 'react';
import { PaintedCanvas } from '@/components/atoms';
import { buddyShots } from '@/lib/strip/buddies';
import { localZone } from '@/lib/strip/date';
import type { Design } from '@/lib/strip/options';
import { paintStrip } from '@/lib/strip/paint';
import { DEFAULT_STYLE } from '@/lib/strip/style';
import styles from './DesignCard.module.css';

interface Props {
  design: Design;
  pressed: boolean;
  onClick: () => void;
  fontVersion: number;
}

const SCALE = 0.15;
/** Shows the last photo and the caption, where the designs differ most. */
const TOP = 2340;

export function DesignCard({ design, pressed, onClick, fontVersion }: Props) {
  const paint = useCallback(
    (c: CanvasRenderingContext2D) => {
      void fontVersion;
      c.setTransform(SCALE, 0, 0, SCALE, 0, -TOP * SCALE);
      paintStrip(c, {
        style: { ...DEFAULT_STYLE, ...design.settings, caption: 'you & me' },
        shots: buddyShots(),
        stickers: [],
        takenAt: Date.now(),
        zones: { L: localZone(), R: 0 },
      });
    },
    [design, fontVersion],
  );
  return (
    <button type="button" className={styles.card} aria-pressed={pressed} onClick={onClick}>
      <PaintedCanvas width={180} height={189} paint={paint} />
      {design.name}
    </button>
  );
}
