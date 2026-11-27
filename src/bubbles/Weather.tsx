import { useApp } from '../lib/context';
import { describe, TOULOUSE } from '../lib/weather';
import { haptic } from '../lib/haptics';
import { IconRefresh, WeatherIcon } from '../components/Icons';

function Consent({ compact }: { compact?: boolean }) {
  const { setSettings } = useApp();
  return (
    <div className={compact ? 'w-consent' : 'w-consent big glass-section'}>
      {!compact && (
        <p className="muted">
          La météo provient d'<b>Open-Meteo</b> (service gratuit, sans compte ni clé, sans publicité), qui utilise les
          modèles de <b>Météo-France</b>. Seules les coordonnées publiques de Toulouse sont envoyées : aucune donnée
          personnelle, pas de géolocalisation.
        </p>
      )}
      <button
        className="pill accent"
        onClick={(e) => {
          e.stopPropagation();
          haptic();
          setSettings((s) => ({ ...s, weatherConsent: true }));
        }}
      >
        Autoriser la météo
      </button>
    </div>
  );
}

function Compact() {
  const { settings, weather } = useApp();
  const d = weather.data;
  return (
    <div className="b-weather">
      <div className="t-sub">{TOULOUSE.name}</div>
      {!settings.weatherConsent ? (
        <>
          <div className="w-placeholder"><WeatherIcon kind="partly" size={58} /></div>
          <Consent compact />
        </>
      ) : !d ? (
        <div className="muted small">{weather.error ?? 'Chargement…'}</div>
      ) : (
        <>
          <div className="w-main">
            <div className="w-temp">{Math.round(d.current.temp)}°</div>
            <WeatherIcon kind={describe(d.current.code).kind} isDay={d.current.isDay} size={62} />
          </div>
          <div className="t-title small">{describe(d.current.code).label}</div>
          <div className="t-sub">
            ↑ {Math.round(d.daily[0].max)}°  ↓ {Math.round(d.daily[0].min)}°
          </div>
        </>
      )}
    </div>
  );
}

const DAY = (iso: string, i: number) =>
  i === 0 ? "Aujourd'hui" : new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');

function Detail() {
  const { settings, setSettings, weather } = useApp();
  if (!settings.weatherConsent) return <Consent />;
  const d = weather.data;
  if (!d) return <p className="muted center">{weather.error ?? 'Chargement…'}</p>;
  const cur = describe(d.current.code);
  const lo = Math.min(...d.daily.map((x) => x.min));
  const hi = Math.max(...d.daily.map((x) => x.max));
  return (
    <div className="detail-weather">
      <section className="w-hero">
        <WeatherIcon kind={cur.kind} isDay={d.current.isDay} size={110} />
        <div>
          <div className="w-temp xl">{Math.round(d.current.temp)}°</div>
          <div className="t-title">{cur.label}</div>
          <div className="muted small">
            Ressenti {Math.round(d.current.feels)}° · Humidité {d.current.humidity}% · Vent {Math.round(d.current.wind)} km/h
          </div>
        </div>
      </section>

      <section className="glass-section hourly">
        {d.hourly.map((h, i) => (
          <div key={h.time} className="hour">
            <div className="small muted">{i === 0 ? 'Maint.' : h.time.slice(11, 13) + 'h'}</div>
            <WeatherIcon kind={describe(h.code).kind} isDay={h.isDay} size={30} />
            <div>{Math.round(h.temp)}°</div>
          </div>
        ))}
      </section>

      <section className="glass-section">
        {d.daily.map((day, i) => (
          <div key={day.date} className="day-row">
            <div className="day-name">{DAY(day.date, i)}</div>
            <WeatherIcon kind={describe(day.code).kind} size={28} />
            <div className="muted t-r">{Math.round(day.min)}°</div>
            <div className="range">
              <div
                className="range-fill"
                style={{ left: `${((day.min - lo) / (hi - lo || 1)) * 100}%`, right: `${100 - ((day.max - lo) / (hi - lo || 1)) * 100}%` }}
              />
            </div>
            <div className="t-r">{Math.round(day.max)}°</div>
          </div>
        ))}
      </section>

      <div className="w-foot">
        <span className="muted small">
          Météo-France via Open-Meteo · mis à jour à {new Date(d.fetchedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </span>
        <button className="icon-btn" aria-label="Actualiser" onClick={() => { haptic(); weather.refresh(); }}>
          <IconRefresh size={18} className={weather.loading ? 'spin' : ''} />
        </button>
        <button className="link-btn" onClick={() => setSettings((s) => ({ ...s, weatherConsent: false }))}>Désactiver</button>
      </div>
    </div>
  );
}

export const Weather = { Compact, Detail };
