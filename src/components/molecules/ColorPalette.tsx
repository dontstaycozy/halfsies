import { AnyColorSwatch, Swatch } from '@/components/atoms';
import { COLORS } from '@/lib/strip/options';
import styles from './ColorPalette.module.css';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function ColorPalette({ value, onChange }: Props) {
  return (
    <div className={styles.palette}>
      {COLORS.map((color) => (
        <Swatch
          key={color.value}
          name={color.name}
          color={color.value}
          pressed={color.value === value}
          onClick={() => onChange(color.value)}
        />
      ))}
      <AnyColorSwatch value={value} onChange={onChange} />
    </div>
  );
}
