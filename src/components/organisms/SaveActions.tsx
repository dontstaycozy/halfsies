import { saveStrip } from '@/booth/saving';
import { useBooth } from '@/booth/store';
import { Button, Card } from '@/components/atoms';
import styles from './SaveActions.module.css';

export function SaveActions() {
  const printable = useBooth((s) => s.style.layout === 'strip');
  return (
    <Card>
      <div className={styles.save}>
        <Button primary onClick={() => void saveStrip('strip')}>
          Save the strip
        </Button>
        {printable && (
          <Button small onClick={() => void saveStrip('print')}>
            Save a 4×6 print sheet
          </Button>
        )}
      </div>
    </Card>
  );
}
