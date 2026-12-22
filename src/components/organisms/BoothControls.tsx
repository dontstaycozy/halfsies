import { requestShoot } from '@/booth/shooting';
import { setBooth, useBooth } from '@/booth/store';
import { Button, Row } from '@/components/atoms';
import { CutThumb, OptionGroup } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';
import styles from './BoothControls.module.css';
import { CameraPicker } from './CameraPicker';

export function BoothControls() {
  const shots = useBooth((s) => s.shots);
  const activeCut = useBooth((s) => s.activeCut);
  const ready = useBooth((s) => s.connected && !s.shooting && !s.switchingCamera);
  const hasStrip = useBooth((s) => !s.shooting && s.shots.every((pair) => pair.L || pair.R));
  const seconds = useSetting('seconds');
  return (
    <div className={styles.controls}>
      <div className={styles.thumbs}>
        {shots.map((pair, i) => (
          <CutThumb key={i} shots={pair} number={i + 1} active={i === activeCut} />
        ))}
      </div>
      <Row align="center">
        <span>Seconds before each cut</span>
        <OptionGroup label="Seconds before each cut" options={OPTIONS.seconds} {...seconds} />
      </Row>
      <Row align="center">
        <Button primary disabled={!ready} onClick={() => requestShoot([0, 1, 2, 3])}>
          Start 4 cuts
        </Button>
        <CameraPicker />
        {hasStrip && <Button onClick={() => setBooth({ view: 'edit' })}>Back to the strip</Button>}
      </Row>
    </div>
  );
}
