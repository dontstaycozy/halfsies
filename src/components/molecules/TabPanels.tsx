import { useState, type ReactNode } from 'react';
import { Button } from '@/components/atoms';
import styles from './TabPanels.module.css';

interface Props {
  label: string;
  tabs: { name: string; content: ReactNode }[];
  /** Stays in view next to whichever tab is open. */
  aside?: ReactNode;
}

/** Shows one group of options at a time, so the page never grows longer than the screen. */
export function TabPanels({ label, tabs, aside }: Props) {
  const [open, setOpen] = useState(tabs[0].name);
  return (
    <div className={styles.tabs}>
      <div className={styles.bar} role="group" aria-label={label}>
        {tabs.map(({ name }) => (
          <Button key={name} small pressed={name === open} onClick={() => setOpen(name)}>
            {name}
          </Button>
        ))}
      </div>
      <div className={aside ? styles.withAside : undefined}>
        {aside}
        {tabs.find(({ name }) => name === open)?.content}
      </div>
    </div>
  );
}
