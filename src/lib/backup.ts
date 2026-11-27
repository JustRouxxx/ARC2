import { migrateSettings, type Settings } from './settings';
import type { Reminder } from './reminders';

export interface Backup {
  app: 'ARC';
  version: 1;
  date: string;
  settings: Settings;
  reminders: Reminder[];
  photo: string | null;
}

/** Crée un fichier de sauvegarde et propose de l'enregistrer (Fichiers / iCloud Drive). */
export async function exportBackup(data: Omit<Backup, 'app' | 'version' | 'date'>) {
  const b: Backup = { app: 'ARC', version: 1, date: new Date().toISOString(), ...data };
  const name = `ARC-sauvegarde-${b.date.slice(0, 10)}.json`;
  const file = new File([JSON.stringify(b)], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
}

/** Lit et vérifie un fichier de sauvegarde. Rien d'autre que les champs attendus n'est accepté. */
export async function readBackup(file: File): Promise<Omit<Backup, 'app' | 'version'>> {
  if (file.size > 25 * 1024 * 1024) throw new Error('Fichier trop volumineux');
  const j = JSON.parse(await file.text());
  if (!j || j.app !== 'ARC') throw new Error("Ce fichier n'est pas une sauvegarde ARC");
  const reminders: Reminder[] = Array.isArray(j.reminders)
    ? j.reminders
        .filter((r: Reminder) => r && typeof r.id === 'string' && typeof r.text === 'string')
        .map((r: Reminder) => ({
          id: r.id,
          text: String(r.text).slice(0, 500),
          due: typeof r.due === 'string' && !isNaN(Date.parse(r.due)) ? r.due : null,
          done: !!r.done,
          notified: !!r.notified,
          createdAt: Number(r.createdAt) || Date.now(),
        }))
    : [];
  const photo = typeof j.photo === 'string' && j.photo.startsWith('data:image/') ? j.photo : null;
  return { date: String(j.date || ''), settings: migrateSettings(j.settings || {}), reminders, photo };
}
