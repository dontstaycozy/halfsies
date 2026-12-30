import { Card } from '@/components/atoms';
import { TabPanels } from '@/components/molecules';
import { ColorPanel } from './ColorPanel';
import { DatePanel } from './DatePanel';
import { DecorationPanel } from './DecorationPanel';
import { DesignPanel } from './DesignPanel';
import { FestivePanel } from './FestivePanel';
import { LookPanel } from './LookPanel';
import { PatternPanel } from './PatternPanel';
import { RetakePanel } from './RetakePanel';
import { StickerPanel } from './StickerPanel';
import { StripPreview } from './StripPreview';

const STYLE_TABS = [
  { name: 'Design', content: <DesignPanel /> },
  { name: 'Festive', content: <FestivePanel /> },
  { name: 'Colours', content: <ColorPanel /> },
  { name: 'Pattern', content: <PatternPanel /> },
  { name: 'Decor', content: <DecorationPanel /> },
];
const EDIT_TABS = [
  ...STYLE_TABS,
  { name: 'Date', content: <DatePanel /> },
  { name: 'Look', content: <LookPanel /> },
  { name: 'Stickers', content: <StickerPanel /> },
  { name: 'Retake', content: <RetakePanel /> },
];

/** In the booth: picking a style before the photos, with a small preview beside it. */
export const BoothStylePanel = () => (
  <Card>
    <TabPanels label="Choose your strip" tabs={STYLE_TABS} aside={<StripPreview />} />
  </Card>
);

/** Afterwards: everything that can still change about the finished strip. */
export const EditPanel = () => (
  <Card>
    <TabPanels label="Decorate" tabs={EDIT_TABS} />
  </Card>
);
