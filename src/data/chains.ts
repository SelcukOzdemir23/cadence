import {NativeModules} from 'react-native';
import type {Preferences} from '../shared/theme';

export type RecentDay = {date: string; tracked: boolean; completed: boolean};
export type Goal = {unit: string | null; target: string | null};
export type Period = {start: string; end: string; length: number};
export type HistoryDay = {date: string; completed: boolean; goal: Goal; amount: string | null; note: string | null};
export type History = {days: HistoryDay[]; periods: Period[]};
export type Counts = {
  tracked: number;
  completed: number;
  totals: {unit: string | null; amount: string}[];
};
export type MonthStats = Counts & {states: string; offset: number};
export type Statistics = {week: Counts; year: Counts; months: MonthStats[]};
export type Summary = {current: number; longest: number; periods: Period[]};
export type Preview = {token: string; date: string; completed: boolean; before: Summary; after: Summary};
export const symbols = {
  book: 'Kitap', music: 'Müzik', run: 'Koşu', water: 'Su',
  leaf: 'Yaprak', moon: 'Uyku', pen: 'Yazı', weights: 'Ağırlık',
};
export type SymbolName = keyof typeof symbols;
export type Chain = {
  icon: SymbolName | null;
  reminder: string | null;
  start: string;
  goal: Goal;
  nextGoal: Goal | null;
  amount: string | null;
  note: string | null;
  id: string;
  name: string;
  current: number;
  longest: number;
  days: RecentDay[];
  periods: Period[];
};
export type Identity = Pick<Chain, 'id' | 'name'>;
export type Archived = Identity & {total: number; last: string | null};
export type Snapshot = {notificationsAllowed: boolean; today: string; chains: Chain[]; archived: Archived[]};

export const store: {
  reorder(ids: string[]): Promise<void>;
  setIcon(id: string, icon: SymbolName | null): Promise<void>;
  pickTime(initial: string, dark: boolean): Promise<string | null>;
  setReminder(id: string, time: string | null): Promise<void>;
  notificationsEnabled(): Promise<boolean>;
  navigationTheme(dark: boolean, surface: string): void;
  statistics(id: string, year: number): Promise<Statistics>;
  history(id: string, month: string): Promise<History>;
  preview(id: string, date: string): Promise<Preview>;
  confirm(token: string): Promise<void>;
  read(): Promise<Snapshot>;
  create(name: string, unit: string | null, target: string | null): Promise<string>;
  saveEntry(id: string, date: string, amount: string | null, note: string | null): Promise<void>;
  schedule(id: string, date: string, unit: string | null, target: string | null): Promise<void>;
  rename(id: string, name: string): Promise<void>;
  setArchived(id: string, archived: boolean): Promise<void>;
  confirmDeletion(id: string, name: string): Promise<boolean>;
  mark(id: string, date: string, completed: boolean): Promise<boolean>;
  loadPreferences(): Promise<Preferences>;
  completionFeedback(): void;
  savePreferences(theme: Preferences['theme'], accent: Preferences['accent'],
    focus: Preferences['focusChainId'], accents: Preferences['accents'], organization: Preferences['organization']): Promise<void>;
} = NativeModules.CadenceDay;
