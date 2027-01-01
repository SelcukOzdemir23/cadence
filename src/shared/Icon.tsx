import React, {useContext} from 'react';
import {Pressable} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {Colors} from './theme';

const paths = {
  star: 'M12 3l3 6 6.6 1-4.8 4.7 1.1 6.5-5.9-3.1-5.9 3.1 1.1-6.5L2.4 10 9 9Z',
  tag: 'M3 3h9l9 9-9 9-9-9ZM8 8h.1',
  cadence: 'M17 5A8.5 8.5 0 1 0 19.5 16M9 11.5L13 15.5L21 7.5',
  sort: 'M5 20V4L2 7m3-3 3 3M13 6h9m-9 6h6m-6 6h3',
  grip: 'M5 9h14M5 15h14',
  up: 'M12 20V4m-7 7 7-7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  music: 'M9 17V6l12-3v11M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  run: 'M16 3a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M4 11l4-4 5 1 3 4h5M13 8l-3 6 5 2-1 6M10 14l-3 5H2',
  water: 'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM9 15q0 2 2 3',
  leaf: 'M5 18C-1 6 12 6 21 3c0 13-6 19-16 15Zm-2 3 12-11',
  moon: 'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z',
  pen: 'M3 4h12M3 9h7M3 14h3m3 3L19 7l3 3-10 10-4 1 1-4Z',
  weights: 'M3 9v6m3-9v12m0-6h12m0-6v12m3-9v6',
  bell: 'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5l-2 3M10 20a2.3 2.3 0 0 0 4 0',
  today: "M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3M8 3v4m8-4v4M8 14l3 3 5-6",
  week: "M4 18v-5M9.3 18V6m5.4 12v-8M20 18V3",
  chain: 'M10 6 12 4a5.66 5.66 0 0 1 8 8l-2 2M14 18l-2 2a5.66 5.66 0 0 1-8-8l2-2M8 16l8-8',
  settings: 'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  plus: 'M12 4v16M4 12h16',
  previous: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
  back: 'M21 12H3m8-8-8 8 8 8',
  edit: 'm4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
  archive: 'M3 4h18v5H3ZM5 9v11h14V9m-9 4h4',
  backup: 'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  appearance: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M15 4v16M18 6v12',
  undo: 'M3 10h11a6 6 0 0 1 0 12M9 4l-6 6 6 6',
  check: 'M4 12l5 5L20 6',
  more: 'M5 12h.1M12 12h.1M19 12h.1',
  clear: 'M6 6l12 12M6 18 18 6',
  pin: 'M6 4h12m-2 0v7l3 4H5l3-4V4m4 11v6',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
};

export type Glyph = keyof typeof paths;

export function Icon({name, size = 22, color}: {name: Glyph; size?: number; color?: string}) {
  const c = useContext(Colors);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={paths[name]} fill="none" stroke={color ?? c.ink}
        strokeWidth={name === 'more' ? 3.8 : name === 'cadence' ? 3.2 : name === 'chain' ? 3 : 1.9}
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconButton({name, title, onPress}: {name: Glyph; title: string; onPress: () => void}) {
  const c = useContext(Colors);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress}
      android_ripple={{color: c.line, borderless: true, radius: 24}}
      style={{width: 48, height: 48, alignItems: 'center', justifyContent: 'center'}}>
      <Icon name={name} size={24} />
    </Pressable>
  );
}
