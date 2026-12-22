import { PaintedCanvas } from '@/components/atoms';
import { drawSticker, STICKER_KINDS } from '@/lib/strip/stickers';
import type { StickerKind } from '@/lib/strip/types';
import styles from './StickerTray.module.css';

const PAINTERS = STICKER_KINDS.map((kind) => ({
  kind,
  paint: (c: CanvasRenderingContext2D) => {
    c.scale(1.02, 1.02);
    c.translate(7, 7);
    drawSticker(c, kind);
  },
}));

export function StickerTray({ onPick }: { onPick: (kind: StickerKind) => void }) {
  return (
    <div className={styles.tray}>
      {PAINTERS.map(({ kind, paint }) => (
        <button key={kind} type="button" aria-label={`Add ${kind}`} onClick={() => onPick(kind)}>
          <PaintedCanvas width={116} height={116} paint={paint} />
        </button>
      ))}
    </div>
  );
}
