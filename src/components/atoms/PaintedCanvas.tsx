import { useEffect, useRef, type ComponentProps } from 'react';

interface Props extends ComponentProps<'canvas'> {
  width: number;
  height: number;
  /** Wrap it in useCallback: the canvas repaints whenever this function changes. */
  paint: (context: CanvasRenderingContext2D) => void;
}

/** A canvas that starts clean and repaints at most once per frame. */
export function PaintedCanvas({ width, height, paint, ...rest }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const context = ref.current?.getContext('2d');
      if (!context) return;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, width, height);
      paint(context);
    });
    return () => cancelAnimationFrame(frame);
  }, [width, height, paint]);
  return <canvas ref={ref} width={width} height={height} {...rest} />;
}
