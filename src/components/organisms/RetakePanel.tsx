import { backToBoothTogether } from '@/booth/connection';
import { requestShoot } from '@/booth/shooting';
import { useBooth } from '@/booth/store';
import { Button, Row } from '@/components/atoms';
import { Section } from '@/components/molecules';

export function RetakePanel() {
  const ready = useBooth((s) => s.connected && !s.shooting);
  return (
    <Section title="Retake a cut">
      <Row>
        {[0, 1, 2, 3].map((cut) => (
          <Button key={cut} small disabled={!ready} onClick={() => requestShoot([cut])}>
            Cut {cut + 1}
          </Button>
        ))}
      </Row>
      <Row>
        <Button small onClick={backToBoothTogether}>
          Take 4 new cuts
        </Button>
      </Row>
    </Section>
  );
}
