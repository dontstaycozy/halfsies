import { useCallback, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { applyDesign, changeSetting } from '@/booth/editing';
import { mySide, useBooth } from '@/booth/store';
import { Button, PaintedCanvas, Row } from '@/components/atoms';
import { ColorPalette, DesignCard, OptionGroup, Section, SectionHeading } from '@/components/molecules';
import { useCanvasFont } from '@/hooks/useCanvasFont';
import { useSetting } from '@/hooks/useSetting';
import { buddyShots } from '@/lib/strip/buddies';
import { DESIGNS, OPTIONS, type DesignSettings } from '@/lib/strip/options';
import { paintStrip } from '@/lib/strip/paint';
import type { Side, StripStyle } from '@/lib/strip/types';
import styles from './DesignPanel.module.css';

const isCurrent = (settings: DesignSettings, style: StripStyle) =>
  (Object.keys(settings) as (keyof DesignSettings)[]).every(
    (key) => settings[key] === style[key] || (key === 'colorRight' && style.colorMode === 'one'),
  );

/** The strip so far. The bunny and bear stand in for cuts that aren't taken yet. */
function StripPreview({ fontVersion }: { fontVersion: number }) {
  const { style, shots, me, them } = useBooth(
    useShallow((s) => ({ style: s.style, shots: s.shots, me: s.me, them: s.them })),
  );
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

export function DesignPanel({ preview = false }: { preview?: boolean }) {
  const style = useBooth((s) => s.style);
  const { role, me, them } = useBooth(useShallow((s) => ({ role: s.role, me: s.me, them: s.them })));
  const fontVersion = useCanvasFont(style.caption);
  const [side, setSide] = useState<Side>('L');
  const half = style.colorMode === 'half';
  const colorKey = half && side === 'R' ? 'colorRight' : 'colorLeft';

  const sideLabel = (which: Side) => {
    const own = mySide(role) === which;
    const name = (own ? me : them)?.name || (which === 'L' ? 'Left' : 'Right');
    return own ? `${name} (you)` : name;
  };

  return (
    <Section title="Choose your strip">
      <div className={preview ? styles.withPreview : undefined}>
        {preview && <StripPreview fontVersion={fontVersion} />}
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
      </div>
      <SectionHeading>Colours</SectionHeading>
      <OptionGroup label="Colours" options={OPTIONS.colorMode} {...useSetting('colorMode')} />
      {half && (
        <Row role="group" aria-label="Which half to colour">
          {(['L', 'R'] as const).map((which) => (
            <Button key={which} small pressed={which === side} onClick={() => setSide(which)}>
              {sideLabel(which)}
            </Button>
          ))}
        </Row>
      )}
      <ColorPalette value={style[colorKey]} onChange={(color) => changeSetting(colorKey, color)} />
      <SectionHeading>Pattern</SectionHeading>
      <OptionGroup label="Pattern" options={OPTIONS.pattern} {...useSetting('pattern')} />
      <SectionHeading>Decorations</SectionHeading>
      <OptionGroup label="Decorations" options={OPTIONS.decoration} {...useSetting('decoration')} />
      <SectionHeading>Photo corners</SectionHeading>
      <OptionGroup label="Photo corners" options={OPTIONS.corners} {...useSetting('corners')} />
    </Section>
  );
}
