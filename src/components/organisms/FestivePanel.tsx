import { SelectField } from '@/components/atoms';
import { Section } from '@/components/molecules';
import { useSetting } from '@/hooks/useSetting';
import { FESTIVE_DESIGNS, OPTIONS } from '@/lib/strip/options';
import type { StripStyle } from '@/lib/strip/types';
import { DesignGallery } from './DesignGallery';

/** Designs for an occasion. The greeting also works on any other design. */
export function FestivePanel() {
  const { value, onChange } = useSetting('greeting');
  return (
    <Section title="Festive designs">
      <DesignGallery designs={FESTIVE_DESIGNS} />
      <SelectField
        label="Greeting"
        options={[...OPTIONS.greeting]}
        value={value}
        onChange={(next) => onChange(next as StripStyle['greeting'])}
      />
    </Section>
  );
}
