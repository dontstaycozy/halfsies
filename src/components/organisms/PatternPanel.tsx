import { OptionGroup, Section, SectionHeading } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { OPTIONS } from '@/lib/strip/options';

export function PatternPanel() {
  return (
    <Section title="Pattern and photo corners">
      <OptionGroup label="Pattern" options={OPTIONS.pattern} {...useSetting('pattern')} />
      <SectionHeading>Photo corners</SectionHeading>
      <OptionGroup label="Photo corners" options={OPTIONS.corners} {...useSetting('corners')} />
    </Section>
  );
}
