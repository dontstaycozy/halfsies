import { applyDesign } from '@/booth/editing';
import { useBooth } from '@/booth/store';
import { DesignCard } from '@/components/molecules';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import type { Design, DesignSettings } from '@/lib/strip/options';
import type { StripStyle } from '@/lib/strip/types';
import styles from './DesignGallery.module.css';

const isCurrent = (settings: DesignSettings, style: StripStyle) =>
  (Object.keys(settings) as (keyof DesignSettings)[]).every(
    (key) => settings[key] === style[key] || (key === 'colorRight' && style.colorMode === 'one'),
  );

export function DesignGallery({ designs }: { designs: Design[] }) {
  const style = useBooth((s) => s.style);
  const fontVersion = useCanvasFont();
  return (
    <div className={styles.gallery}>
      {designs.map((design) => (
        <DesignCard
          key={design.name}
          design={design}
          fontVersion={fontVersion}
          pressed={isCurrent(design.settings, style)}
          onClick={() => applyDesign(design)}
        />
      ))}
    </div>
  );
}
