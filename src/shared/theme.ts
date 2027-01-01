import {createContext} from 'react';

export const themes = ['system', 'light', 'dark'] as const;
export const accents = ['pine', 'clay', 'iris'] as const;
export type Preferences = {
  theme: (typeof themes)[number];
  accent: (typeof accents)[number];
  organization: Record<string, string>;
  accents: Record<string, (typeof accents)[number]>;
  focusChainId: string | null;
};

export const defaults: Preferences = {theme: 'system', accent: 'pine', organization: {}, accents: {}, focusChainId: null};

export function palette(dark: boolean, accent: Preferences['accent']) {
  const colors = dark
    ? {pine: '#87E4C1', clay: '#FFBE97', iris: '#C7C6FF'}
    : {pine: '#006A56', clay: '#93431E', iris: '#4E548D'};
  return {
    danger: dark ? '#FFB5AA' : '#A62B23',
    subtle: colors[accent] + (dark ? '1C' : '10'),
    navigation: dark ? '#21372F' : '#EFF2EC',
    surface: dark ? '#182722' : '#FCFCF7',
    ink: dark ? '#FCFCF7' : '#182722',
    secondary: dark ? '#C0CEC7' : '#52605A',
    line: dark ? '#40574D' : '#CCD7D1',
    accent: colors[accent],
  };
}

export const Colors = createContext(palette(false, 'pine'));
