import type { ReactNode } from 'react';
import styles from './Section.module.css';

interface Props {
  /** Read out by screen readers. On screen, the open tab already says it. */
  title: string;
  children: ReactNode;
}

export function Section({ title, children }: Props) {
  return (
    <fieldset className={styles.section}>
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

export const SectionHeading = ({ children }: { children: ReactNode }) => (
  <h3 className={styles.heading}>{children}</h3>
);
