import type { StripStyle } from './types';

/** Every setting that is picked from a fixed list. Add a choice here and the UI and the network checks follow. */
export const OPTIONS = {
  seconds: [
    { value: 3, label: '3' },
    { value: 5, label: '5' },
    { value: 10, label: '10' },
  ],
  colorMode: [
    { value: 'one', label: 'One colour' },
    { value: 'half', label: 'Half and half' },
  ],
  pattern: [
    { value: 'plain', label: 'Plain' },
    { value: 'dots', label: 'Dots' },
    { value: 'gingham', label: 'Gingham' },
    { value: 'hearts', label: 'Hearts' },
    { value: 'stripes', label: 'Stripes' },
    { value: 'checker', label: 'Checks' },
    { value: 'flowers', label: 'Flowers' },
    { value: 'stars', label: 'Stars' },
  ],
  decoration: [
    { value: '', label: 'None' },
    { value: 'heart', label: 'Hearts' },
    { value: 'bow', label: 'Bows' },
    { value: 'star', label: 'Stars' },
    { value: 'tulip', label: 'Tulips' },
    { value: 'cloud', label: 'Clouds' },
    { value: 'moon', label: 'Moons' },
    { value: 'cherry', label: 'Cherries' },
    { value: 'plane', label: 'Paper planes' },
  ],
  corners: [
    { value: 'square', label: 'Square' },
    { value: 'round', label: 'Rounded' },
  ],
  dateMode: [
    { value: 'one', label: 'Date' },
    { value: 'both', label: 'Both our times' },
    { value: 'off', label: 'No date' },
  ],
  dateFormat: [
    { value: 'dot', label: '2026.12.22' },
    { value: 'dmy', label: '22 Dec 2026' },
    { value: 'mdy', label: 'Dec 22, 2026' },
  ],
  look: [
    { value: 'none', label: 'Original' },
    { value: 'milky', label: 'Milky' },
    { value: 'blush', label: 'Blush' },
    { value: 'film', label: 'Film' },
    { value: 'mono', label: 'Mono' },
  ],
  layout: [
    { value: 'strip', label: 'Long strip' },
    { value: 'grid', label: '2 × 2' },
  ],
} as const;

export const COLORS = [
  { name: 'Strawberry milk', value: '#ffc7d6' },
  { name: 'Peach', value: '#ffd9bf' },
  { name: 'Butter', value: '#ffedb3' },
  { name: 'Matcha', value: '#d3e8be' },
  { name: 'Mint', value: '#c2ebdd' },
  { name: 'Sky', value: '#c3e1f8' },
  { name: 'Periwinkle', value: '#cdd2fa' },
  { name: 'Lilac', value: '#e4d0f5' },
  { name: 'Cream', value: '#fff6e3' },
  { name: 'White', value: '#ffffff' },
  { name: 'Black', value: '#26222b' },
];

export type DesignSettings = Pick<
  StripStyle,
  'colorMode' | 'colorLeft' | 'colorRight' | 'pattern' | 'decoration' | 'corners'
>;
export interface Design {
  name: string;
  settings: DesignSettings;
}

const design = (
  name: string,
  colorMode: DesignSettings['colorMode'],
  colorLeft: string,
  colorRight: string,
  pattern: DesignSettings['pattern'],
  decoration: DesignSettings['decoration'],
  corners: DesignSettings['corners'],
): Design => ({ name, settings: { colorMode, colorLeft, colorRight, pattern, decoration, corners } });

export const DESIGNS: Design[] = [
  design('Halfsies', 'half', '#ffc7d6', '#c3e1f8', 'plain', '', 'square'),
  design('Picnic', 'one', '#ffc7d6', '#ffc7d6', 'gingham', 'cherry', 'square'),
  design('Ribbon', 'one', '#fff6e3', '#fff6e3', 'plain', 'bow', 'round'),
  design('Love note', 'half', '#ffc7d6', '#e4d0f5', 'hearts', 'heart', 'round'),
  design('Daydream', 'one', '#c3e1f8', '#c3e1f8', 'plain', 'cloud', 'round'),
  design('Goodnight', 'half', '#cdd2fa', '#e4d0f5', 'stars', 'moon', 'round'),
  design('Flower shop', 'half', '#d3e8be', '#ffedb3', 'flowers', 'tulip', 'round'),
  design('Checkmate', 'half', '#e4d0f5', '#ffedb3', 'checker', '', 'square'),
  design('Candy', 'half', '#c2ebdd', '#ffd9bf', 'stripes', '', 'round'),
  design('Polka', 'one', '#ffedb3', '#ffedb3', 'dots', 'star', 'square'),
  design('Classic', 'one', '#ffffff', '#ffffff', 'plain', '', 'square'),
  design('Midnight', 'one', '#26222b', '#26222b', 'stars', '', 'square'),
];
