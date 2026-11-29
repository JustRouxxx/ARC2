export type BubbleId = 'music' | 'clock' | 'reminders' | 'siri' | 'weather' | 'settings';
export type Wallpaper = 'aurora' | 'ocean' | 'dusk' | 'nebula' | 'black' | 'photo' | 'video';

export interface Settings {
  order: BubbleId[];
  enabled: Record<BubbleId, boolean>;
  accent: string;
  wallpaper: Wallpaper;
  animSpeed: number; // 0 = figé, 1 = normal, 2 = rapide
  waveIntensity: number; // 0.3 .. 1
  glassBlur: number; // px
  bgBlur: number; // flou du fond (profondeur), px
  bgDim: number; // assombrissement du fond 0..0.8
  photoWaves: boolean; // vagues par-dessus la photo
  lastBackup: string | null;
  haptics: boolean;
  clock24: boolean;
  clockSeconds: boolean;
  weatherConsent: boolean;
  deezerConsent: boolean;
  deezerUrl: string;
  shortcuts: { play: string; next: string; prev: string; siri: string };
}

export const ALL_BUBBLES: BubbleId[] = ['music', 'clock', 'reminders', 'siri', 'weather', 'settings'];

export const BUBBLE_LABEL: Record<BubbleId, string> = {
  music: 'Musique',
  clock: 'Horloge',
  reminders: 'Rappels',
  siri: 'Siri',
  weather: 'Météo',
  settings: 'Paramètres',
};

export const ACCENTS = ['#5b8cff', '#8b5cf6', '#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#ffffff'];

export const WALLPAPERS: { id: Wallpaper; name: string; colors: string[] }[] = [
  { id: 'aurora', name: 'Aurore', colors: ['#2b5bff', '#7c3aed', '#06b6d4', '#ec4899'] },
  { id: 'ocean', name: 'Océan', colors: ['#0ea5e9', '#1d4ed8', '#22d3ee', '#6366f1'] },
  { id: 'dusk', name: 'Crépuscule', colors: ['#db2777', '#7c3aed', '#f97316', '#4f46e5'] },
  { id: 'nebula', name: 'Nébuleuse', colors: ['#9333ea', '#c026d3', '#4338ca', '#0891b2'] },
  { id: 'black', name: 'Noir pur', colors: [] },
];

export const DEFAULT_SETTINGS: Settings = {
  order: [...ALL_BUBBLES],
  enabled: { music: true, clock: true, reminders: true, siri: true, weather: true, settings: true },
  accent: '#5b8cff',
  wallpaper: 'aurora',
  animSpeed: 1,
  waveIntensity: 0.85,
  glassBlur: 26,
  bgBlur: 22,
  bgDim: 0.25,
  photoWaves: false,
  lastBackup: null,
  haptics: true,
  clock24: true,
  clockSeconds: true,
  weatherConsent: false,
  deezerConsent: false,
  deezerUrl: '',
  shortcuts: { play: 'ARC Lecture', next: 'ARC Suivant', prev: 'ARC Précédent', siri: 'ARC Siri' },
};

/** Fusionne les réglages sauvegardés avec les valeurs par défaut (pour les futures versions). */
export function migrateSettings(s: Partial<Settings>): Settings {
  const merged: Settings = {
    ...DEFAULT_SETTINGS,
    ...s,
    enabled: { ...DEFAULT_SETTINGS.enabled, ...(s.enabled || {}) },
    shortcuts: { ...DEFAULT_SETTINGS.shortcuts, ...(s.shortcuts || {}) },
  };
  const order = (s.order || []).filter((id) => ALL_BUBBLES.includes(id));
  for (const id of ALL_BUBBLES) if (!order.includes(id)) order.push(id);
  merged.order = order;
  merged.enabled.settings = true; // la bulle Paramètres ne peut pas être désactivée
  return merged;
}

/** Ouvre un raccourci de l'app Raccourcis d'Apple (méthode officielle, URL scheme documenté). */
export function runShortcut(name: string) {
  window.location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(name);
}
