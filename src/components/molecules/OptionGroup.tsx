import { Button, Row } from '@/components/atoms';

interface Props<T extends string | number> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Pick one from a short list. */
export function OptionGroup<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  return (
    <Row role="group" aria-label={label}>
      {options.map((option) => (
        <Button key={option.value} small pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </Button>
      ))}
    </Row>
  );
}
