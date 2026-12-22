import { useCallback } from 'react';
import { changeSetting } from '@/booth/editing';
import { useBooth } from '@/booth/store';
import type { StripStyle, StyleKey } from '@/lib/strip/types';

/** One shared strip setting, ready to spread onto an input: `<OptionGroup {...useSetting('look')} />`. */
export function useSetting<K extends StyleKey>(key: K) {
  const value = useBooth((s) => s.style[key]);
  const onChange = useCallback((next: StripStyle[K]) => changeSetting(key, next), [key]);
  return { value, onChange };
}
