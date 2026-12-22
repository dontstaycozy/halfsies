import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { changeSetting } from '@/booth/editing';
import { mySide, useBooth } from '@/booth/store';
import { Button, Row } from '@/components/atoms';
import { ColorPalette, OptionGroup, Section } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';
import type { Side } from '@/lib/strip/types';

export function ColorPanel() {
  const style = useBooth((s) => s.style);
  const { role, me, them } = useBooth(useShallow((s) => ({ role: s.role, me: s.me, them: s.them })));
  const [side, setSide] = useState<Side>('L');
  const half = style.colorMode === 'half';
  const colorKey = half && side === 'R' ? 'colorRight' : 'colorLeft';

  const sideLabel = (which: Side) => {
    const own = mySide(role) === which;
    const name = (own ? me : them)?.name || (which === 'L' ? 'Left' : 'Right');
    return own ? `${name} (you)` : name;
  };

  return (
    <Section title="Colours">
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
    </Section>
  );
}
