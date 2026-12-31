import { answerKnock } from '@/booth/connection';
import { useBooth } from '@/booth/store';
import { Button } from '@/components/atoms';
import { DoorCard } from '@/components/molecules';

/** Asks the host before anyone new gets to see them. */
export function Door() {
  const knocker = useBooth((s) => s.knocker);
  if (!knocker) return null;
  return (
    <DoorCard key={knocker.id} name={knocker.name}>
      <Button primary onClick={() => answerKnock(knocker.id, true)}>
        Let them in
      </Button>
      <Button onClick={() => answerKnock(knocker.id, false)}>Turn away</Button>
    </DoorCard>
  );
}
