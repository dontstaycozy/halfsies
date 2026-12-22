import type { ComponentProps } from 'react';
import styles from './Row.module.css';

interface Props extends ComponentProps<'div'> {
  align?: 'start' | 'center' | 'between' | 'end';
}

/** Things side by side that wrap when they run out of room. */
export function Row({ align = 'start', ...rest }: Props) {
  return <div className={`${styles.row} ${styles[align]}`} {...rest} />;
}
