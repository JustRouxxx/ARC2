import { useRef, useState } from 'react';
import { useApp } from '../lib/context';
import { fileToWallpaper } from '../lib/photoStore';
import { exportBackup, readBackup } from '../lib/backup';
import { ACCENTS, BUBBLE_LABEL, DEFAULT_SETTINGS, WALLPAPERS, type BubbleId, type Settings } from '../lib/settings';
import { haptic } from '../lib/haptics';
import { IconDown, IconGear, IconUp } from '../components/Icons';

function Compact() {
  const { settings } = useApp();
  const n = settings.order.filter((id) => settings.enabled[id]).length;
  return (
    <div className="b-settings">
      <IconGear size={64} className="gear" />
      <div className="t-title">Paramètres</div>
      <div className="t-sub">{n} bulles actives</div>
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={'toggle' + (on ? ' on' : '')}
      onClick={() => { haptic(); onChange(!on); }}
    >
      <span className="knob" />
    </button>
  );
}

function Slider({ value, min, max, step, onChange }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <input
      type="range"
      className="slider"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ ['--p' as string]: `${((value - min) / (max - min)) * 100}%` }}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

function Detail() {
  const { settings: s, setSettings, photo, setPhoto, video, setVideo, reminders, setReminders, toast } = useApp();
  const videoInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pickPhoto = () => {
    haptic();
    photoInput.current?.click();
  };
  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    try {
      await setPhoto(await fileToWallpaper(f));
      setSettings((p) => ({ ...p, wallpaper: 'photo' }));
      toast('Fond d\u2019écran mis à jour');
    } catch {
      toast('Impossible de lire cette photo');
    } finally {
      setBusy(false);
    }
  };
  const pickVideo = () => {
    haptic();
    videoInput.current?.click();
  };
  const onVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 400 * 1024 * 1024) {
      toast('Vidéo trop lourde (max. 400 Mo) : choisis-en une plus courte');
      return;
    }
    setBusy(true);
    try {
      await setVideo(f);
      setSettings((p) => ({ ...p, wallpaper: 'video' }));
      toast(f.size > 80 * 1024 * 1024 ? 'Vidéo enregistrée (lourde : une vidéo courte sera plus fluide)' : 'Fond vidéo activé');
    } catch {
      toast("Impossible d'enregistrer cette vidéo (espace insuffisant ?)");
    } finally {
      setBusy(false);
    }
  };
  const removeVideo = async () => {
    haptic();
    await setVideo(null);
    setSettings((p) => ({ ...p, wallpaper: p.wallpaper === 'video' ? 'aurora' : p.wallpaper }));
  };
  const removePhoto = async () => {
    haptic();
    await setPhoto(null);
    setSettings((p) => ({ ...p, wallpaper: p.wallpaper === 'photo' ? 'aurora' : p.wallpaper }));
  };

  const doExport = async () => {
    haptic();
    const r = await exportBackup({ settings: s, reminders, photo });
    if (r !== 'cancelled') {
      setSettings((p) => ({ ...p, lastBackup: new Date().toISOString() }));
      toast('Sauvegarde créée');
    }
  };
  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const b = await readBackup(f);
      const when = b.date ? new Date(b.date).toLocaleString('fr-FR') : 'date inconnue';
      if (!confirm(`Restaurer la sauvegarde du ${when} ?\nTes réglages, rappels et fond d'écran actuels seront remplacés.`)) return;
      await setPhoto(b.photo);
      setReminders(() => b.reminders);
      setSettings(() => (b.settings.wallpaper === 'video' && !video ? { ...b.settings, wallpaper: 'aurora' } : b.settings));
      haptic();
      toast('Sauvegarde restaurée ✓');
    } catch (err) {
      toast((err as Error).message || 'Fichier illisible');
    }
  };
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((p) => ({ ...p, [k]: v }));

  const move = (id: BubbleId, dir: -1 | 1) => {
    haptic();
    setSettings((p) => {
      const order = [...p.order];
      const i = order.indexOf(id);
      const j = i + dir;
      if (j < 0 || j >= order.length) return p;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...p, order };
    });
  };

  return (
    <div className="detail-settings">
      <section className="glass-section">
        <h3>Bulles</h3>
        <p className="muted small">Ordre d'affichage et activation.</p>
        <ul className="order-list">
          {s.order.map((id, i) => (
            <li key={id}>
              <span className="grow">{BUBBLE_LABEL[id]}</span>
              <button className="icon-btn" disabled={i === 0} aria-label="Monter" onClick={() => move(id, -1)}><IconUp size={18} /></button>
              <button className="icon-btn" disabled={i === s.order.length - 1} aria-label="Descendre" onClick={() => move(id, 1)}><IconDown size={18} /></button>
              {id === 'settings' ? (
                <span className="toggle-placeholder muted small">Toujours</span>
              ) : (
                <Toggle label={'Activer ' + BUBBLE_LABEL[id]} on={s.enabled[id]} onChange={(v) => set('enabled', { ...s.enabled, [id]: v })} />
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="glass-section">
        <h3>Couleur d'accent</h3>
        <div className="swatches">
          {ACCENTS.map((c) => (
            <button
              key={c}
              aria-label={'Couleur ' + c}
              className={'swatch' + (s.accent === c ? ' on' : '')}
              style={{ background: c }}
              onClick={() => { haptic(); set('accent', c); }}
            />
          ))}
          <label className="swatch custom" aria-label="Couleur personnalisée">
            <input type="color" value={s.accent} onChange={(e) => set('accent', e.target.value)} />
          </label>
        </div>
      </section>

      <section className="glass-section">
        <h3>Fond d'écran</h3>
        <div className="wallpapers">
          <button className={'wp' + (s.wallpaper === 'photo' ? ' on' : '')} onClick={() => (photo ? (haptic(), set('wallpaper', 'photo')) : pickPhoto())}>
            <span className="wp-preview wp-photo" style={photo ? { backgroundImage: `url(${photo})` } : undefined}>
              {!photo && <span className="wp-plus">+</span>}
            </span>
            <span className="small">{busy ? 'Chargement…' : 'Ma photo'}</span>
          </button>
          <button className={'wp' + (s.wallpaper === 'video' ? ' on' : '')} onClick={() => (video ? (haptic(), set('wallpaper', 'video')) : pickVideo())}>
            <span className="wp-preview wp-photo">
              {video ? <video src={video} muted playsInline preload="metadata" className="wp-video" /> : <span className="wp-plus">▶︎</span>}
            </span>
            <span className="small">Ma vidéo</span>
          </button>
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              className={'wp' + (s.wallpaper === w.id ? ' on' : '')}
              onClick={() => { haptic(); set('wallpaper', w.id); }}
            >
              <span
                className="wp-preview"
                style={{
                  background: w.colors.length
                    ? `radial-gradient(120% 80% at 20% 90%, ${w.colors[0]}, transparent 60%), radial-gradient(100% 70% at 80% 70%, ${w.colors[1]}, transparent 60%), radial-gradient(80% 60% at 60% 100%, ${w.colors[2]}, transparent 70%), #000`
                    : '#000',
                }}
              />
              <span className="small">{w.name}</span>
            </button>
          ))}
        </div>
        <input ref={photoInput} type="file" accept="image/*" hidden onChange={onPhoto} />
        <input ref={videoInput} type="file" accept="video/*" hidden onChange={onVideo} />
        <div className="wp-actions">
          <button className="pill" onClick={pickPhoto}>{photo ? 'Changer de photo' : 'Choisir une photo'}</button>
          <button className="pill" onClick={pickVideo}>{video ? 'Changer de vidéo' : 'Choisir une vidéo'}</button>
          {photo && <button className="link-btn danger" onClick={removePhoto}>Retirer la photo</button>}
          {video && <button className="link-btn danger" onClick={removeVideo}>Retirer la vidéo</button>}
        </div>
        <div className="set-row">
          <span className="grow">Profondeur (flou du fond)</span>
          <span className="muted small">{s.bgBlur} px</span>
        </div>
        <Slider value={s.bgBlur} min={0} max={60} step={1} onChange={(v) => set('bgBlur', v)} />
        <div className="set-row">
          <span className="grow">Assombrir le fond</span>
          <span className="muted small">{Math.round(s.bgDim * 100)} %</span>
        </div>
        <Slider value={s.bgDim} min={0} max={0.8} step={0.05} onChange={(v) => set('bgDim', v)} />
        {(s.wallpaper === 'photo' || s.wallpaper === 'video') && (
          <div className="set-row">
            <span className="grow">Vagues par-dessus {s.wallpaper === 'video' ? 'la vidéo' : 'la photo'}</span>
            <Toggle label="Vagues sur la photo" on={s.photoWaves} onChange={(v) => set('photoWaves', v)} />
          </div>
        )}
        <p className="muted small">Photo et vidéo restent uniquement sur ton iPhone. La vidéo tourne en boucle, sans son, avec un fondu invisible à la jonction. Astuce : <b>maintiens le doigt sur une zone vide</b> du tableau de bord pour n'afficher que le fond ; touche l'écran pour revenir.</p>
      </section>

      <section className="glass-section">
        <h3>Animations</h3>
        <div className="set-row">
          <span className="grow">Vitesse des vagues</span>
          <span className="muted small">{s.animSpeed === 0 ? 'Figées' : s.animSpeed < 0.8 ? 'Lente' : s.animSpeed < 1.5 ? 'Normale' : 'Rapide'}</span>
        </div>
        <Slider value={s.animSpeed} min={0} max={2} step={0.1} onChange={(v) => set('animSpeed', v)} />
        <div className="set-row">
          <span className="grow">Intensité des couleurs</span>
        </div>
        <Slider value={s.waveIntensity} min={0.3} max={1} step={0.05} onChange={(v) => set('waveIntensity', v)} />
        <div className="set-row">
          <span className="grow">Flou du verre</span>
        </div>
        <Slider value={s.glassBlur} min={8} max={40} step={1} onChange={(v) => set('glassBlur', v)} />
        <div className="set-row">
          <span className="grow">Retour haptique</span>
          <Toggle label="Retour haptique" on={s.haptics} onChange={(v) => set('haptics', v)} />
        </div>
      </section>

      <section className="glass-section">
        <h3>Horloge</h3>
        <div className="set-row">
          <span className="grow">Format 24 h</span>
          <Toggle label="Format 24 heures" on={s.clock24} onChange={(v) => set('clock24', v)} />
        </div>
        <div className="set-row">
          <span className="grow">Afficher les secondes</span>
          <Toggle label="Secondes" on={s.clockSeconds} onChange={(v) => set('clockSeconds', v)} />
        </div>
      </section>

      <section className="glass-section">
        <h3>Connexions externes</h3>
        <p className="muted small">ARC ne contacte aucun service sans ton accord. Aucune publicité, aucun suivi.</p>
        <div className="set-row">
          <span className="grow">Météo (Open-Meteo / Météo-France)</span>
          <Toggle label="Météo" on={s.weatherConsent} onChange={(v) => set('weatherConsent', v)} />
        </div>
        <div className="set-row">
          <span className="grow">Lecteur Deezer intégré</span>
          <Toggle label="Deezer" on={s.deezerConsent} onChange={(v) => set('deezerConsent', v)} />
        </div>
      </section>

      <section className="glass-section">
        <h3>Noms des raccourcis Apple</h3>
        {(
          [
            ['play', 'Lecture / pause'],
            ['prev', 'Précédent'],
            ['next', 'Suivant'],
            ['siri', 'Bulle Siri'],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="set-row">
            <span className="grow">{label}</span>
            <input
              className="field small-field"
              value={s.shortcuts[k]}
              onChange={(e) => set('shortcuts', { ...s.shortcuts, [k]: e.target.value })}
            />
          </label>
        ))}
      </section>

      <section className="glass-section">
        <h3>Sauvegarde</h3>
        <p className="muted small">
          Tout est enregistré automatiquement sur cet iPhone à chaque changement. Pour ne rien perdre (changement
          d'iPhone, app supprimée), crée un fichier de sauvegarde : réglages, rappels et photo de fond (la vidéo n'est pas incluse car trop lourde : garde-la dans ta galerie). Choisis ensuite
          « Enregistrer dans Fichiers » (iCloud Drive).
        </p>
        <div className="wp-actions">
          <button className="pill accent" onClick={doExport}>Créer une sauvegarde</button>
          <button className="pill" onClick={() => { haptic(); backupInput.current?.click(); }}>Restaurer…</button>
        </div>
        <input ref={backupInput} type="file" accept=".json,application/json" hidden onChange={onImport} />
        <p className="muted small">
          {s.lastBackup ? 'Dernière sauvegarde : ' + new Date(s.lastBackup).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : 'Aucune sauvegarde créée pour l\u2019instant.'}
        </p>
      </section>

      <button
        className="link-btn danger"
        onClick={() => {
          if (confirm('Réinitialiser tous les réglages ? (les rappels sont conservés)')) {
            haptic();
            setSettings((p) => ({ ...DEFAULT_SETTINGS, lastBackup: p.lastBackup }));
          }
        }}
      >
        Réinitialiser les réglages
      </button>
      <p className="muted small center">ARC 1.0 · données stockées uniquement sur cet iPhone</p>
    </div>
  );
}

export const SettingsBubble = { Compact, Detail };
