import { useState } from 'react';
import { saveGif, saveStrip } from '@/booth/saving';
import { useBooth } from '@/booth/store';
import { Button, Card } from '@/components/atoms';
import { TabBar } from '@/components/molecules';
import { DatePanel } from './DatePanel';
import { DesignPanel } from './DesignPanel';
import styles from './EditPanel.module.css';
import { LookPanel } from './LookPanel';
import { RetakePanel } from './RetakePanel';
import { StickerPanel } from './StickerPanel';

const PANELS = {
  Design: DesignPanel,
  Date: DatePanel,
  Look: LookPanel,
  Stickers: StickerPanel,
  Retake: RetakePanel,
};
type Tab = keyof typeof PANELS;
const TABS = Object.keys(PANELS) as Tab[];

/** Everything that decorates the strip: one long panel on desktop, tabs on phones. */
export function EditPanel() {
  const [tab, setTab] = useState<Tab>('Design');
  const [makingGif, setMakingGif] = useState(false);
  const makeGif = async () => {
    setMakingGif(true);
    await saveGif();
    setMakingGif(false);
  };
  const printable = useBooth((s) => s.style.layout === 'strip');
  return (
    <Card>
      <TabBar tabs={TABS} value={tab} onChange={setTab} />
      {TABS.map((name) => {
        const Panel = PANELS[name];
        return (
          <div key={name} className={styles.panel} data-active={name === tab}>
            <Panel />
          </div>
        );
      })}
      <div className={styles.save}>
        <Button primary onClick={() => void saveStrip('strip')}>
          Save the strip
        </Button>
        <Button disabled={makingGif} onClick={() => void makeGif()}>
          {makingGif ? 'Making the GIF…' : 'Save as a moving GIF'}
        </Button>
        {printable && (
          <Button onClick={() => void saveStrip('print')}>Save a 4×6 print sheet (2 strips)</Button>
        )}
      </div>
    </Card>
  );
}
