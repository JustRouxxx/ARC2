import type { WeatherKind } from '../lib/weather';

type P = { size?: number; className?: string };
const s = (size = 24) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const IconPlay = ({ size }: P) => (<svg {...s(size)} fill="currentColor" stroke="none"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>);
export const IconPlayPause = ({ size }: P) => (<svg {...s(size)} fill="currentColor" stroke="none"><path d="M3 5.6v12.8a.9.9 0 0 0 1.4.75l9.2-6.4a.9.9 0 0 0 0-1.5L4.4 4.85A.9.9 0 0 0 3 5.6Z" /><rect x="15.5" y="5" width="2.4" height="14" rx="1" /><rect x="19.6" y="5" width="2.4" height="14" rx="1" /></svg>);
export const IconNext = ({ size }: P) => (<svg {...s(size)} fill="currentColor" stroke="none"><path d="M3 6.6v10.8a.8.8 0 0 0 1.25.66L12 12.66V17.4a.8.8 0 0 0 1.25.66l7.9-5.4a.8.8 0 0 0 0-1.32l-7.9-5.4A.8.8 0 0 0 12 6.6v4.74L4.25 5.94A.8.8 0 0 0 3 6.6Z" /></svg>);
export const IconPrev = ({ size }: P) => (<svg {...s(size)} fill="currentColor" stroke="none" style={{ transform: 'scaleX(-1)' }}><path d="M3 6.6v10.8a.8.8 0 0 0 1.25.66L12 12.66V17.4a.8.8 0 0 0 1.25.66l7.9-5.4a.8.8 0 0 0 0-1.32l-7.9-5.4A.8.8 0 0 0 12 6.6v4.74L4.25 5.94A.8.8 0 0 0 3 6.6Z" /></svg>);
export const IconNote = ({ size }: P) => (<svg {...s(size)}><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>);
export const IconExternal = ({ size }: P) => (<svg {...s(size)}><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" /></svg>);
export const IconPlus = ({ size }: P) => (<svg {...s(size)} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>);
export const IconTrash = ({ size }: P) => (<svg {...s(size)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>);
export const IconEdit = ({ size }: P) => (<svg {...s(size)}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>);
export const IconCheck = ({ size }: P) => (<svg {...s(size)} strokeWidth={2.6}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IconCalendar = ({ size }: P) => (<svg {...s(size)}><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>);
export const IconBell = ({ size }: P) => (<svg {...s(size)}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>);
export const IconChevron = ({ size }: P) => (<svg {...s(size)} strokeWidth={2.4}><path d="m15 5-7 7 7 7" /></svg>);
export const IconUp = ({ size }: P) => (<svg {...s(size)} strokeWidth={2.2}><path d="m6 15 6-6 6 6" /></svg>);
export const IconDown = ({ size }: P) => (<svg {...s(size)} strokeWidth={2.2}><path d="m6 9 6 6 6-6" /></svg>);
export const IconRefresh = ({ size, className }: P) => (<svg {...s(size)} className={className}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>);
export const IconGear = ({ size, className }: P) => (
  <svg {...s(size)} className={className} strokeWidth={1.5}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6h.01a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.01a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51.96Z" />
  </svg>
);

/** Icônes météo animées discrètement (CSS). */
export function WeatherIcon({ kind, isDay = true, size = 64 }: { kind: WeatherKind; isDay?: boolean; size?: number }) {
  const sun = (
    <g className="wi-sun">
      <circle cx="32" cy="30" r="10" fill="url(#wi-sun)" />
      <g className="wi-rays" stroke="#fcd34d" strokeWidth="2.6" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1="32" y1="12" x2="32" y2="7" transform={`rotate(${i * 45} 32 30)`} />
        ))}
      </g>
    </g>
  );
  const moon = <path className="wi-moon" d="M38 18a12 12 0 1 0 8 19 10 10 0 0 1-8-19Z" fill="#c7d2fe" />;
  const cloud = (cls = 'wi-cloud', op = 1) => (
    <path className={cls} opacity={op} d="M20 48h26a9 9 0 0 0 0-18 13 13 0 0 0-25-2A10 10 0 0 0 20 48Z" fill="url(#wi-cloud)" />
  );
  const drops = (n: number, snow = false) => (
    <g className={snow ? 'wi-snow' : 'wi-rain'}>
      {Array.from({ length: n }).map((_, i) =>
        snow ? (
          <circle key={i} cx={22 + i * 9} cy="54" r="2" fill="#e0f2fe" style={{ animationDelay: `${i * 0.4}s` }} />
        ) : (
          <line key={i} x1={24 + i * 8} y1="52" x2={21 + i * 8} y2="58" stroke="#7dd3fc" strokeWidth="2.4" strokeLinecap="round" style={{ animationDelay: `${i * 0.25}s` }} />
        )
      )}
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="wi" aria-hidden="true">
      <defs>
        <radialGradient id="wi-sun" cx=".4" cy=".35"><stop offset="0" stopColor="#fff7c2" /><stop offset="1" stopColor="#fbbf24" /></radialGradient>
        <linearGradient id="wi-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b8c4dc" /></linearGradient>
      </defs>
      {kind === 'clear' && (isDay ? sun : moon)}
      {kind === 'partly' && (<><g transform="translate(-6 -6)">{isDay ? sun : moon}</g>{cloud()}</>)}
      {kind === 'cloudy' && (<><g transform="translate(8 -8) scale(.8)">{cloud('wi-cloud2', 0.6)}</g>{cloud()}</>)}
      {kind === 'fog' && (<>{cloud('wi-cloud', 0.7)}<g className="wi-fog" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round"><line x1="14" y1="54" x2="44" y2="54" /><line x1="20" y1="59" x2="50" y2="59" /></g></>)}
      {kind === 'drizzle' && (<>{cloud()}{drops(3)}</>)}
      {kind === 'rain' && (<>{cloud()}{drops(4)}</>)}
      {kind === 'snow' && (<>{cloud()}{drops(4, true)}</>)}
      {kind === 'storm' && (<>{cloud()}<path className="wi-bolt" d="M33 46l-6 10h6l-3 8 9-12h-6l3-6Z" fill="#fde047" /></>)}
    </svg>
  );
}
