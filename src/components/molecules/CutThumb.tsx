import { useCallback } from 'react';
import { PaintedCanvas } from '@/components/atoms';
import type { ShotPair } from '@/lib/strip/types';
import styles from './CutThumb.module.css';

interface Props {
  shots: ShotPair;
  number: number;
  active: boolean;
}

export function CutThumb({ shots, number, active }: Props) {
  const paint = useCallback(
    (c: CanvasRenderingContext2D) => {
      if (shots.L) c.drawImage(shots.L.canvas, 0, 0, 134, 180);
      if (shots.R) c.drawImage(shots.R.canvas, 134, 0, 134, 180);
    },
    [shots],
  );
  const taken = shots.L || shots.R ? 'taken' : 'not taken yet';
  return (
    <PaintedCanvas
      width={268}
      height={180}
      paint={paint}
      role="img"
      aria-label={`Cut ${number}, ${taken}`}
      className={active ? `${styles.thumb} ${styles.active}` : styles.thumb}
    />
  );
}
