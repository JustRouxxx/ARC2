import { useApp } from '../lib/context';
import { runShortcut } from '../lib/settings';
import { haptic } from '../lib/haptics';

function Orb({ big = false }: { big?: boolean }) {
  return (
    <div className={'siri-orb' + (big ? ' big' : '')} aria-hidden="true">
      <div className="orb-layer l1" />
      <div className="orb-layer l2" />
      <div className="orb-layer l3" />
      <div className="orb-gloss" />
    </div>
  );
}

function Compact() {
  return (
    <div className="b-siri">
      <Orb />
      <div className="t-title">Siri</div>
      <div className="t-sub">Toucher pour les options</div>
    </div>
  );
}

function Detail() {
  const { settings } = useApp();
  return (
    <div className="detail-siri">
      <Orb big />
      <p className="muted center">
        Pour ta sécurité, iOS n'autorise aucune application web à déclencher Siri ou le micro. Voici les accès officiels :
      </p>
      <div className="siri-actions">
        <button className="pill accent" onClick={() => { haptic(); runShortcut(settings.shortcuts.siri); }}>
          Lancer mon raccourci « {settings.shortcuts.siri} »
        </button>
        <button className="pill" onClick={() => { haptic(); window.location.href = 'shortcuts://'; }}>Ouvrir l'app Raccourcis</button>
      </div>
      <section className="glass-section">
        <h3>Parler à Siri</h3>
        <ul className="steps">
          <li><b>Maintiens le bouton latéral</b> de l'iPhone, ou dis <b>« Dis Siri »</b>.</li>
          <li><b>Écrire à Siri</b> : touche deux fois le bas de l'écran (à activer dans Réglages → Apple Intelligence et Siri).</li>
          <li><b>Ton raccourci « {settings.shortcuts.siri} »</b> : crée-le dans Raccourcis (ex. action « Dicter le texte » puis « Créer un rappel »). Tu peux aussi le lancer en disant à Siri son nom.</li>
        </ul>
      </section>
    </div>
  );
}

export const Siri = { Compact, Detail };
