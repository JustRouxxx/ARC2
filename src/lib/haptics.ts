/**
 * Retour haptique.
 * Safari iOS ne supporte PAS navigator.vibrate(). Depuis iOS 18, Safari produit
 * un léger « tic » haptique lorsqu'un interrupteur natif (<input type="checkbox" switch>)
 * est basculé par un toucher. On utilise ce comportement officiel du navigateur.
 * Il ne fonctionne que pendant un geste de l'utilisateur (toucher), pas en arrière-plan.
 */
let enabled = true;
let label: HTMLLabelElement | null = null;

export function setHapticsEnabled(v: boolean) {
  enabled = v;
}

function ensureSwitch() {
  if (label) return label;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.id = 'arc-haptic';
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');
  label = document.createElement('label');
  label.htmlFor = 'arc-haptic';
  label.setAttribute('aria-hidden', 'true');
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
  wrap.append(input, label);
  document.body.append(wrap);
  return label;
}

export function haptic() {
  if (!enabled) return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
      return;
    }
    ensureSwitch().click();
  } catch {
    /* pas de retour haptique disponible */
  }
}
