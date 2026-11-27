import { useState } from 'react';
import { useApp } from '../lib/context';
import { runShortcut } from '../lib/settings';
import { haptic } from '../lib/haptics';
import { IconExternal, IconNext, IconNote, IconPlayPause, IconPrev } from '../components/Icons';

/** Ouvre l'app Deezer installée (lien profond officiel), sinon le site deezer.com. */
export function openDeezer() {
  const start = Date.now();
  window.location.href = 'deezer://www.deezer.com';
  setTimeout(() => {
    if (!document.hidden && Date.now() - start < 2500) window.location.href = 'https://www.deezer.com/fr/';
  }, 1600);
}

/** Convertit un lien Deezer (playlist / album / titre / artiste) en lecteur officiel widget.deezer.com */
export function deezerWidgetUrl(url: string): string | null {
  const m = url.trim().match(/deezer\.com\/(?:[a-z]{2}\/)?(playlist|album|track|artist)\/(\d+)/i);
  if (!m) return null;
  const type = m[1].toLowerCase() === 'artist' ? 'artist' : m[1].toLowerCase();
  return `https://widget.deezer.com/widget/dark/${type}/${m[2]}${type === 'artist' ? '/top_tracks' : ''}`;
}

function Controls({ big = false }: { big?: boolean }) {
  const { settings } = useApp();
  const sz = big ? 30 : 20;
  const act = (name: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    haptic();
    runShortcut(name);
  };
  return (
    <div className={'music-ctrl' + (big ? ' big' : '')}>
      <button className="glass-btn round" aria-label="Morceau précédent" onClick={act(settings.shortcuts.prev)}><IconPrev size={sz} /></button>
      <button className="glass-btn round main" aria-label="Lecture / pause" onClick={act(settings.shortcuts.play)}><IconPlayPause size={sz + 4} /></button>
      <button className="glass-btn round" aria-label="Morceau suivant" onClick={act(settings.shortcuts.next)}><IconNext size={sz} /></button>
    </div>
  );
}

function Compact() {
  return (
    <div className="b-music">
      <div className="music-top">
        <div className="cover"><IconNote size={26} /></div>
        <div className="music-meta">
          <div className="t-title">Deezer</div>
          <div className="t-sub">Commandes via Raccourcis</div>
        </div>
      </div>
      <Controls />
      <button
        className="pill"
        onClick={(e) => {
          e.stopPropagation();
          haptic();
          openDeezer();
        }}
      >
        Ouvrir Deezer <IconExternal size={14} />
      </button>
    </div>
  );
}

function Detail() {
  const { settings, setSettings } = useApp();
  const [link, setLink] = useState(settings.deezerUrl);
  const widget = settings.deezerConsent ? deezerWidgetUrl(settings.deezerUrl) : null;

  return (
    <div className="detail-music">
      <section className="panel-row">
        <div className="cover xl"><IconNote size={54} /></div>
        <div className="grow">
          <h2>Deezer</h2>
          <p className="muted">
            iOS ne permet pas à une application web de lire le morceau en cours dans l'app Deezer, ni d'afficher sa
            pochette. Les boutons ci-dessous lancent tes raccourcis Apple, qui pilotent la lecture en cours (Deezer compris).
          </p>
          <Controls big />
          <button className="pill accent" onClick={() => { haptic(); openDeezer(); }}>
            Ouvrir l'app Deezer <IconExternal size={14} />
          </button>
        </div>
      </section>

      <section className="glass-section">
        <h3>Lecteur Deezer intégré (optionnel)</h3>
        {!settings.deezerConsent ? (
          <>
            <p className="muted">
              Le lecteur officiel Deezer peut afficher pochette, titre et artiste d'une playlist ou d'un album, directement ici.
              Cela connecte ARC au service <b>widget.deezer.com</b> (Deezer peut alors déposer ses propres cookies).
              Selon ta connexion à Deezer dans ce lecteur, il peut ne jouer que des extraits de 30 s.
            </p>
            <button className="pill accent" onClick={() => { haptic(); setSettings((s) => ({ ...s, deezerConsent: true })); }}>
              J'autorise la connexion à Deezer
            </button>
          </>
        ) : (
          <>
            <div className="field-row">
              <input
                className="field"
                placeholder="Lien Deezer : https://www.deezer.com/fr/playlist/…"
                value={link}
                inputMode="url"
                onChange={(e) => setLink(e.target.value)}
              />
              <button className="pill accent" onClick={() => { haptic(); setSettings((s) => ({ ...s, deezerUrl: link.trim() })); }}>OK</button>
            </div>
            {settings.deezerUrl && !widget && (
              <p className="warn">Lien non reconnu. Dans Deezer : Partager → Copier le lien, puis ouvre-le dans Safari pour obtenir l'adresse complète « deezer.com/…/playlist/123 ».</p>
            )}
            {widget && (
              <iframe
                className="deezer-frame"
                title="Lecteur Deezer"
                src={widget}
                allow="encrypted-media; clipboard-write"
                referrerPolicy="no-referrer"
              />
            )}
            <button className="link-btn" onClick={() => setSettings((s) => ({ ...s, deezerConsent: false }))}>Retirer l'autorisation Deezer</button>
          </>
        )}
      </section>

      <section className="glass-section">
        <h3>Configurer les boutons (une seule fois, 2 minutes)</h3>
        <ol className="steps">
          <li>Ouvre l'app <b>Raccourcis</b> → <b>+</b> (nouveau raccourci).</li>
          <li>Ajoute l'action <b>Lecture/Pause</b> (catégorie Multimédia ; le nom exact peut varier légèrement).</li>
          <li>Renomme le raccourci exactement <b>« {settings.shortcuts.play} »</b>.</li>
          <li>Recommence avec l'action <b>Passer au morceau suivant</b> → « {settings.shortcuts.next} », puis <b>Revenir au morceau précédent</b> → « {settings.shortcuts.prev} ».</li>
        </ol>
        <p className="muted small">
          Limite iOS : en touchant un bouton, iOS bascule brièvement sur l'app Raccourcis. Les noms sont modifiables dans Paramètres.
          Les contrôles natifs restent aussi disponibles dans le Centre de contrôle et sur l'écran verrouillé.
        </p>
      </section>
    </div>
  );
}

export const Music = { Compact, Detail };
