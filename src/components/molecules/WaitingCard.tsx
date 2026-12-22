import type { ReactNode } from 'react';
import styles from './WaitingCard.module.css';

interface Props {
  side: 'L' | 'R';
  text: string;
  code?: string;
  /** Buttons, if there is anything to do about it. */
  children?: ReactNode;
}

/** Fills the other half of the stage while nobody is in it. */
export function WaitingCard({ side, text, code, children }: Props) {
  return (
    <div className={`${styles.card} ${side === 'L' ? styles.left : styles.right}`} role="status">
      <p>{text}</p>
      {code && <div className={styles.code}>{code}</div>}
      {children}
    </div>
  );
}
