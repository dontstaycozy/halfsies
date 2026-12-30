import { Section } from '@/components/molecules';
import { DESIGNS } from '@/lib/strip/options';
import { DesignGallery } from './DesignGallery';

/** Ready-made combinations of colours, pattern and decorations. */
export function DesignPanel() {
  return (
    <Section title="Choose your strip">
      <DesignGallery designs={DESIGNS} />
    </Section>
  );
}
