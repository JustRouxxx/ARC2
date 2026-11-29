import { createContext, useContext } from 'react';
import type { Settings } from './settings';
import type { Reminder } from './reminders';
import type { useWeather } from './weather';

export interface AppCtx {
  settings: Settings;
  setSettings: (u: (s: Settings) => Settings) => void;
  reminders: Reminder[];
  setReminders: (u: (r: Reminder[]) => Reminder[]) => void;
  toast: (msg: string) => void;
  weather: ReturnType<typeof useWeather>;
  photo: string | null;
  setPhoto: (dataUrl: string | null) => Promise<void>;
  video: string | null;
  setVideo: (file: Blob | null) => Promise<void>;
}

export const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);
