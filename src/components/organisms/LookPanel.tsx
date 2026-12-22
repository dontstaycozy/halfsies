import { Checkbox } from '@/components/atoms';
import { OptionGroup, Section } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';

export function LookPanel() {
  return (
    <Section title="Look">
      <OptionGroup label="Filter" options={OPTIONS.look} {...useSetting('look')} />
      <OptionGroup label="Layout" options={OPTIONS.layout} {...useSetting('layout')} />
      <Checkbox label="Flip photos so writing reads the right way" {...useSetting('flip')} />
    </Section>
  );
}
