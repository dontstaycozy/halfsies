import { Button } from '@/components/atoms';
import styles from './TabBar.module.css';

interface Props<T extends string> {
  tabs: readonly T[];
  value: T;
  onChange: (tab: T) => void;
}

/** Only shown on phones, where the edit panels don't fit under each other. */
export function TabBar<T extends string>({ tabs, value, onChange }: Props<T>) {
  return (
    <div className={styles.tabs} role="group" aria-label="Decorate">
      {tabs.map((tab) => (
        <Button key={tab} small pressed={tab === value} onClick={() => onChange(tab)}>
          {tab}
        </Button>
      ))}
    </div>
  );
}
