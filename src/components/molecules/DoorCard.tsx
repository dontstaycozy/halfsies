import type { ReactNode } from 'react';
import styles from './DoorCard.module.css';

interface Props {
  name: string;
  children: ReactNode;
}

/** Floats above the page, so nothing moves when someone knocks. It never takes the focus. */
export function DoorCard({ name, children }: Props) {
  return (
    <section className={styles.door} aria-label="Someone at the door">
      <div role="alert">
        <p className={styles.who}>{name || 'Someone'} wants to come in</p>
        <p>They'll see your camera once you let them in.</p>
      </div>
      <div className={styles.answers}>{children}</div>
    </section>
  );
}
