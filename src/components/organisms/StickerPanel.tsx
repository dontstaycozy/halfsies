import { addSticker, editSelectedSticker, type StickerAction } from '@/booth/editing';
import { useBooth } from '@/booth/store';
import { Button, Row } from '@/components/atoms';
import { Section, StickerTray } from '@/components/molecules';

const ACTIONS: { action: StickerAction; label: string }[] = [
  { action: 'bigger', label: 'Bigger' },
  { action: 'smaller', label: 'Smaller' },
  { action: 'turn', label: 'Turn' },
  { action: 'remove', label: 'Remove' },
];

export function StickerPanel() {
  const nothingSelected = useBooth((s) => s.selectedId === null);
  return (
    <Section title="Stickers">
      <StickerTray onPick={addSticker} />
      <Row>
        {ACTIONS.map(({ action, label }) => (
          <Button key={action} small disabled={nothingSelected} onClick={() => editSelectedSticker(action)}>
            {label}
          </Button>
        ))}
      </Row>
    </Section>
  );
}
