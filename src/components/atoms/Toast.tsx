import styles from './Toast.module.css';

/** Stays in the page while empty so screen readers announce new messages. */
export function Toast({ text }: { text?: string }) {
  return <div role="status">{text && <div className={styles.toast}>{text}</div>}</div>;
}
