import {NativeModules} from 'react-native';
import type {Preferences} from './theme';

export type RecentDay = {date: string; completed: boolean};

export const store: {
  read(): Promise<RecentDay[]>;
  complete(day: string): Promise<RecentDay[]>;
  loadPreferences(): Promise<Preferences>;
  savePreferences(theme: Preferences['theme'], accent: Preferences['accent'],
    focus: Preferences['focusChainId']): Promise<void>;
} = NativeModules.CadenceDay;
