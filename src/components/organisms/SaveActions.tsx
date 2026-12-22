import { useState } from 'react';
import { saveGif, saveStrip } from '@/booth/saving';
import { useBooth } from '@/booth/store';
import { Button, Card } from '@/components/atoms';
import styles from './SaveActions.module.css';

export function SaveActions() {
  const printable = useBooth((s) => s.style.layout === 'strip');
  const [makingGif, setMakingGif] = useState(false);
  const makeGif = async () => {
    setMakingGif(true);
    await saveGif();
    setMakingGif(false);
  };
  return (
    <Card>
      <div className={styles.save}>
        <Button primary onClick={() => void saveStrip('strip')}>
          Save the strip
        </Button>
        <Button small disabled={makingGif} onClick={() => void makeGif()}>
          {makingGif ? 'Making the GIF…' : 'Save as a moving GIF'}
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
