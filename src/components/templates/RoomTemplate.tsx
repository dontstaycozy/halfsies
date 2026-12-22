import type { ReactNode } from 'react';
import styles from './RoomTemplate.module.css';

interface Props {
  mode: 'booth' | 'edit';
  bar: ReactNode;
  stage: ReactNode;
  /** Shutter controls in the booth, the strip itself while editing. */
  main: ReactNode;
  side: ReactNode;
}

/**
 * The stage keeps its place in the tree in both modes, so the videos never restart
 * between the booth and the editor.
 */
export function RoomTemplate({ mode, bar, stage, main, side }: Props) {
  return (
    <main className={`${styles.room} ${styles[mode]}`}>
      <div className={styles.bar}>{bar}</div>
      <div className={styles.stage}>{stage}</div>
      <div className={styles.main}>{main}</div>
      <div className={styles.side}>{side}</div>
    </main>
  );
}
