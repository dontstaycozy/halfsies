import type { ReactNode } from 'react';
import styles from './LobbyTemplate.module.css';

interface Props {
  form: ReactNode;
  picture: ReactNode;
}

export function LobbyTemplate({ form, picture }: Props) {
  return (
    <main className={styles.lobby}>
      <div className={styles.form}>{form}</div>
      <div className={styles.picture}>{picture}</div>
    </main>
  );
}
