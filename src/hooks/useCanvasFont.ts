import { useEffect, useState } from 'react';

/**
 * Canvas text doesn't redraw by itself when a web font arrives. This number changes once the
 * letters in `text` are ready; list it as a dependency of the drawing.
 */
export function useCanvasFont(text = '') {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    document.fonts
      .load('80px Jua', `0123456789${text}`)
      .then(() => active && setVersion((v) => v + 1))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [text]);
  return version;
}
