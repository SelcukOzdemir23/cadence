import {NativeModules} from 'react-native';
import type {Preferences} from '../shared/theme';

export type RecentDay = {date: string; tracked: boolean; completed: boolean};
export type Chain = {
  id: string;
  name: string;
  current: number;
  longest: number;
  days: RecentDay[];
  periods: {start: string; end: string; length: number}[];
};
export type Identity = Pick<Chain, 'id' | 'name'>;
export type Archived = Identity & {total: number; last: string | null};
export type Snapshot = {today: string; chains: Chain[]; archived: Archived[]};

export const store: {
  read(): Promise<Snapshot>;
  create(name: string): Promise<string>;
  rename(id: string, name: string): Promise<void>;
  setArchived(id: string, archived: boolean): Promise<void>;
  confirmDeletion(id: string, name: string): Promise<boolean>;
  mark(id: string, date: string, completed: boolean): Promise<void>;
  loadPreferences(): Promise<Preferences>;
  savePreferences(theme: Preferences['theme'], accent: Preferences['accent'],
    focus: Preferences['focusChainId'], accents: Preferences['accents']): Promise<void>;
} = NativeModules.CadenceDay;
