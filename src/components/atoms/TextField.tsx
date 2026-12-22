import type { ComponentProps } from 'react';
import styles from './TextField.module.css';

interface Props extends Omit<ComponentProps<'input'>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Big spaced capitals, for invite codes. */
  code?: boolean;
}

export function TextField({ label, onChange, code, ...rest }: Props) {
  return (
    <label className={styles.label}>
      {label}
      <input
        type="text"
        className={code ? `${styles.input} ${styles.code}` : styles.input}
        onChange={(event) => onChange(event.target.value)}
        {...rest}
      />
    </label>
  );
}
