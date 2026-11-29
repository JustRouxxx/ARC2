/**
 * Photo de fond d'écran, stockée dans IndexedDB (sur l'iPhone uniquement).
 * IndexedDB accepte des fichiers bien plus gros que le stockage local classique.
 */
const DB = 'arc';
const STORE = 'files';
const KEY = 'wallpaper-photo';

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise<T>((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result as T);
    req.onerror = () => rej(req.error);
  });
}

export async function loadPhoto(): Promise<string | null> {
  try {
    return (await tx<string | undefined>('readonly', (s) => s.get(KEY))) ?? null;
  } catch {
    return null;
  }
}

export async function savePhoto(dataUrl: string | null) {
  try {
    if (dataUrl) await tx('readwrite', (s) => s.put(dataUrl, KEY));
    else await tx('readwrite', (s) => s.delete(KEY));
  } catch {
    /* stockage indisponible */
  }
}

/** Réduit la photo choisie (max 1800 px) et la convertit en JPEG léger. */
export async function fileToWallpaper(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const max = 1800;
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k);
    const h = Math.round(img.naturalHeight * k);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---------- Vidéo de fond (Blob dans IndexedDB) ---------- */
const VKEY = 'wallpaper-video';

export async function loadVideo(): Promise<Blob | null> {
  try {
    const v = await tx<Blob | undefined>('readonly', (s) => s.get(VKEY));
    return v instanceof Blob ? v : null;
  } catch {
    return null;
  }
}

export async function saveVideo(blob: Blob | null) {
  if (blob) await tx('readwrite', (s) => s.put(blob, VKEY));
  else await tx('readwrite', (s) => s.delete(VKEY)).catch(() => {});
}
