import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { putSticker, removeSticker } from '@/booth/editing';
import { getBooth, setBooth, useBooth } from '@/booth/store';
import { PaintedCanvas } from '@/components/atoms';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import { stripGeometry } from '@/lib/strip/geometry';
import { paintStrip } from '@/lib/strip/paint';
import styles from './StripEditor.module.css';

const SEND_EVERY_MS = 60;
const NUDGE: Record<string, [number, number]> = {
  ArrowLeft: [-0.01, 0],
  ArrowRight: [0.01, 0],
  ArrowUp: [0, -0.005],
  ArrowDown: [0, 0.005],
};

const selectedSticker = () => {
  const { stickers, selectedId } = getBooth();
  return stickers.find((s) => s.id === selectedId);
};

/** Pointer position as fractions of the strip, and the sticker under it. */
function locate(canvas: HTMLElement, clientX: number, clientY: number) {
  const { style, stickers } = getBooth();
  const { width, height } = stripGeometry(style.layout);
  const box = canvas.getBoundingClientRect();
  const x = (clientX - box.left) / box.width;
  const y = (clientY - box.top) / box.height;
  const sticker = stickers.findLast((s) => Math.hypot((x - s.x) * width, (y - s.y) * height) < s.scale * 56 + 20);
  return { x, y, sticker };
}

/** The finished strip. Stickers can be dragged, or moved with the arrow keys. */
export function StripEditor() {
  const { style, shots, stickers, takenAt, zones, selectedId } = useBooth(
    useShallow((s) => ({
      style: s.style,
      shots: s.shots,
      stickers: s.stickers,
      takenAt: s.takenAt,
      zones: s.zones,
      selectedId: s.selectedId,
    })),
  );
  const fontVersion = useCanvasFont(style.caption + style.placeLeft + style.placeRight);
  const wrapper = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const lastSent = useRef(0);

  const { width, height } = stripGeometry(style.layout);
  const scale = style.layout === 'grid' ? 0.55 : 0.5;
  const paint = useCallback(
    (c: CanvasRenderingContext2D) => {
      void fontVersion;
      c.scale(scale, scale);
      paintStrip(c, { style, shots, stickers, takenAt, zones }, selectedId);
    },
    [scale, style, shots, stickers, takenAt, zones, selectedId, fontVersion],
  );

  // React's touch listeners are passive, and only a non-passive one can stop the page
  // scrolling while a sticker is dragged. Touches beside a sticker still scroll.
  useEffect(() => {
    const canvas = wrapper.current?.querySelector('canvas');
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (canvas && locate(canvas, touch.clientX, touch.clientY).sticker) event.preventDefault();
    };
    canvas?.addEventListener('touchstart', onTouchStart, { passive: false });
    return () => canvas?.removeEventListener('touchstart', onTouchStart);
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const { x, y, sticker } = locate(event.currentTarget, event.clientX, event.clientY);
    setBooth({ selectedId: sticker?.id ?? null });
    if (!sticker) return;
    grab.current = { dx: x - sticker.x, dy: y - sticker.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const sticker = grab.current && selectedSticker();
    if (!grab.current || !sticker) return;
    const { x, y } = locate(event.currentTarget, event.clientX, event.clientY);
    const due = Date.now() - lastSent.current > SEND_EVERY_MS;
    if (due) lastSent.current = Date.now();
    putSticker({ ...sticker, x: x - grab.current.dx, y: y - grab.current.dy }, due ? 'local' : 'silent');
  };
  const onPointerEnd = () => {
    const sticker = grab.current && selectedSticker();
    grab.current = null;
    if (sticker) putSticker(sticker);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const sticker = selectedSticker();
    if (!sticker) return;
    const step = NUDGE[event.key];
    if (step) putSticker({ ...sticker, x: sticker.x + step[0], y: sticker.y + step[1] });
    else if (event.key === 'Delete' || event.key === 'Backspace') removeSticker(sticker.id);
    else return;
    event.preventDefault();
  };

  return (
    <div ref={wrapper} className={styles.sheet} data-layout={style.layout}>
      <PaintedCanvas
        className={styles.strip}
        width={Math.round(width * scale)}
        height={Math.round(height * scale)}
        paint={paint}
        tabIndex={0}
        aria-label="Your photo strip. Drag stickers to move them; arrow keys move the selected sticker."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
