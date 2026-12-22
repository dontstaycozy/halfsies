import { applyDesign } from '@/booth/editing';
import { useBooth } from '@/booth/store';
import { DesignCard, Section } from '@/components/molecules';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import { DESIGNS, type DesignSettings } from '@/lib/strip/options';
import type { StripStyle } from '@/lib/strip/types';
import styles from './DesignPanel.module.css';

const isCurrent = (settings: DesignSettings, style: StripStyle) =>
  (Object.keys(settings) as (keyof DesignSettings)[]).every(
    (key) => settings[key] === style[key] || (key === 'colorRight' && style.colorMode === 'one'),
  );

/** Ready-made combinations of colours, pattern and decorations. */
export function DesignPanel() {
  const style = useBooth((s) => s.style);
  const fontVersion = useCanvasFont();
  return (
    <Section title="Choose your strip">
      <div className={styles.gallery}>
        {DESIGNS.map((design) => (
          <DesignCard
            key={design.name}
            design={design}
            fontVersion={fontVersion}
            pressed={isCurrent(design.settings, style)}
            onClick={() => applyDesign(design)}
          />
        ))}
      </div>
    </Section>
  );
}
