import { useApp } from '../lib/context';
import { useNow } from '../lib/useNow';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function useParts() {
  const { settings } = useApp();
  const now = useNow();
  let h = now.getHours();
  let suffix = '';
  if (!settings.clock24) {
    suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
  }
  return {
    now,
    hh: String(h).padStart(2, '0'),
    mm: String(now.getMinutes()).padStart(2, '0'),
    ss: String(now.getSeconds()).padStart(2, '0'),
    suffix,
    weekday: cap(now.toLocaleDateString('fr-FR', { weekday: 'long' })),
    date: now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    showSec: settings.clockSeconds,
  };
}

function Compact() {
  const p = useParts();
  return (
    <div className="b-clock">
      <div className="t-sub accent-text">{p.weekday}</div>
      <div className="clock-big" aria-live="off">
        {p.hh}
        <span className="colon">:</span>
        {p.mm}
      </div>
      <div className="clock-foot">
        <span className="t-sub">{p.date}</span>
        {p.showSec && <span className="sec">{p.ss}</span>}
        {p.suffix && <span className="sec">{p.suffix}</span>}
      </div>
    </div>
  );
}

function Detail() {
  const p = useParts();
  const progress = p.now.getSeconds() / 60;
  const R = 46;
  const C = 2 * Math.PI * R;
  return (
    <div className="detail-clock">
      <div className="ring-wrap">
        <svg viewBox="0 0 100 100" className="ring">
          <circle cx="50" cy="50" r={R} className="ring-bg" />
          <circle cx="50" cy="50" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <div className="ring-inner">
          <div className="clock-huge">
            {p.hh}
            <span className="colon">:</span>
            {p.mm}
          </div>
          {p.showSec && <div className="sec-big">{p.ss}{p.suffix && ' ' + p.suffix}</div>}
        </div>
      </div>
      <div className="clock-date">
        <div className="accent-text weekday">{p.weekday}</div>
        <div className="date-long">{p.date}</div>
        <div className="muted small">Heure de ton iPhone · {Intl.DateTimeFormat().resolvedOptions().timeZone}</div>
      </div>
    </div>
  );
}

export const Clock = { Compact, Detail };
