import styles from './Swatch.module.css';

interface SwatchProps {
  name: string;
  color: string;
  pressed: boolean;
  onClick: () => void;
}

export function Swatch({ name, color, pressed, onClick }: SwatchProps) {
  return (
    <button
      type="button"
      className={styles.swatch}
      style={{ background: color }}
      title={name}
      aria-label={name}
      aria-pressed={pressed}
      onClick={onClick}
    />
  );
}

interface AnyColorProps {
  value: string;
  onChange: (value: string) => void;
}

/** Opens the system colour picker. */
export function AnyColorSwatch({ value, onChange }: AnyColorProps) {
  return (
    <label className={`${styles.swatch} ${styles.any}`} title="Pick any colour">
      <input
        type="color"
        aria-label="Pick any colour"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
