import { useCallback, useEffect, useState } from 'react';
import { readJSON, writeJSON } from './storage';

// Toulouse (Capitole). Seules ces coordonnées publiques sont envoyées : aucune donnée personnelle.
export const TOULOUSE = { lat: 43.6045, lon: 1.4442, name: 'Toulouse' };
const URL_API =
  'https://api.open-meteo.com/v1/forecast?latitude=' +
  TOULOUSE.lat +
  '&longitude=' +
  TOULOUSE.lon +
  '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m' +
  '&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min' +
  '&timezone=Europe%2FParis&forecast_days=6&models=meteofrance_seamless';

export interface WeatherData {
  fetchedAt: number;
  current: { temp: number; feels: number; humidity: number; code: number; isDay: boolean; wind: number };
  hourly: { time: string; temp: number; code: number; isDay: boolean }[];
  daily: { date: string; code: number; max: number; min: number }[];
}

export type WeatherKind = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export function describe(code: number): { label: string; kind: WeatherKind } {
  if (code === 0) return { label: 'Ciel dégagé', kind: 'clear' };
  if (code === 1) return { label: 'Plutôt dégagé', kind: 'partly' };
  if (code === 2) return { label: 'Partiellement nuageux', kind: 'partly' };
  if (code === 3) return { label: 'Couvert', kind: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Brouillard', kind: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Bruine', kind: 'drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Pluie', kind: 'rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Neige', kind: 'snow' };
  if (code >= 95) return { label: 'Orage', kind: 'storm' };
  return { label: '—', kind: 'cloudy' };
}

const TTL = 15 * 60 * 1000;

export function useWeather(consent: boolean) {
  const [data, setData] = useState<WeatherData | null>(() => readJSON<WeatherData | null>('weather', null));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (force = false) => {
      if (!consent) return;
      const cached = readJSON<WeatherData | null>('weather', null);
      if (!force && cached && Date.now() - cached.fetchedAt < TTL) {
        setData(cached);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(URL_API, { referrerPolicy: 'no-referrer', credentials: 'omit' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        const nowIso = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).replace(' ', 'T');
        const startIdx = Math.max(0, (j.hourly.time as string[]).findIndex((t) => t.slice(0, 13) >= nowIso.slice(0, 13)));
        const d: WeatherData = {
          fetchedAt: Date.now(),
          current: {
            temp: j.current.temperature_2m,
            feels: j.current.apparent_temperature,
            humidity: j.current.relative_humidity_2m,
            code: j.current.weather_code,
            isDay: j.current.is_day === 1,
            wind: j.current.wind_speed_10m,
          },
          hourly: (j.hourly.time as string[]).slice(startIdx, startIdx + 12).map((t, i) => ({
            time: t,
            temp: j.hourly.temperature_2m[startIdx + i],
            code: j.hourly.weather_code[startIdx + i],
            isDay: j.hourly.is_day[startIdx + i] === 1,
          })),
          daily: (j.daily.time as string[]).map((t, i) => ({
            date: t,
            code: j.daily.weather_code[i],
            max: j.daily.temperature_2m_max[i],
            min: j.daily.temperature_2m_min[i],
          })),
        };
        writeJSON('weather', d);
        setData(d);
      } catch {
        setError('Météo indisponible (hors ligne ?)');
      } finally {
        setLoading(false);
      }
    },
    [consent]
  );

  useEffect(() => {
    load();
    const t = setInterval(() => load(), TTL);
    const onVis = () => !document.hidden && load();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [load]);

  return { data: consent ? data : null, error, loading, refresh: () => load(true) };
}
