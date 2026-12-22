import { OptionGroup, Section } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';

export function DecorationPanel() {
  return (
    <Section title="Decorations">
      <OptionGroup label="Decorations" options={OPTIONS.decoration} {...useSetting('decoration')} />
    </Section>
  );
}
