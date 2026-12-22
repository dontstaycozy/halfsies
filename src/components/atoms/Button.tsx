import type { ComponentProps } from 'react';
import styles from './Button.module.css';

interface Props extends ComponentProps<'button'> {
  primary?: boolean;
  small?: boolean;
  /** Set it to make this a toggle. */
  pressed?: boolean;
}

export function Button({ primary, small, pressed, ...rest }: Props) {
  const className = [styles.button, primary && styles.primary, small && styles.small].filter(Boolean).join(' ');
  return <button type="button" className={className} aria-pressed={pressed} {...rest} />;
}
