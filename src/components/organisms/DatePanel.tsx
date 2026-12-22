import { Checkbox, TextField } from '@/components/atoms';
import { OptionGroup, Section } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';
import { MAX_TEXT } from '@/lib/strip/style';
import styles from './DatePanel.module.css';

export function DatePanel() {
  const dateMode = useSetting('dateMode');
  const placeLeft = useSetting('placeLeft');
  const placeRight = useSetting('placeRight');
  return (
    <Section title="Date and caption">
      <TextField label="Caption" maxLength={MAX_TEXT.caption} autoComplete="off" {...useSetting('caption')} />
      <OptionGroup label="Date" options={OPTIONS.dateMode} {...dateMode} />
      <OptionGroup label="Date format" options={OPTIONS.dateFormat} {...useSetting('dateFormat')} />
      {dateMode.value === 'both' && (
        <div className={styles.places}>
          <TextField label="Left place" maxLength={MAX_TEXT.placeLeft} autoComplete="off" {...placeLeft} />
          <TextField label="Right place" maxLength={MAX_TEXT.placeRight} autoComplete="off" {...placeRight} />
        </div>
      )}
      <Checkbox label="Film-camera date on each photo" {...useSetting('filmDate')} />
    </Section>
  );
}
