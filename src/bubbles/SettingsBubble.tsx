import { useApp } from '../lib/context';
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
  const { settings: s, setSettings } = useApp();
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

      <button
        className="link-btn danger"
        onClick={() => {
          if (confirm('Réinitialiser tous les réglages ? (les rappels sont conservés)')) {
            haptic();
            setSettings(() => DEFAULT_SETTINGS);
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
