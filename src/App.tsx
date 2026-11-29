import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Background } from './components/Background';
import { Ctx, type AppCtx } from './lib/context';
import { useLocalState } from './lib/storage';
import { BUBBLE_LABEL, DEFAULT_SETTINGS, migrateSettings, type BubbleId, type Settings } from './lib/settings';
import { haptic, setHapticsEnabled } from './lib/haptics';
import type { Reminder } from './lib/reminders';
import { useWeather } from './lib/weather';
import { loadPhoto, loadVideo, savePhoto, saveVideo } from './lib/photoStore';
import { IconChevron } from './components/Icons';
import { Music } from './bubbles/Music';
import { Clock } from './bubbles/Clock';
import { Reminders } from './bubbles/Reminders';
import { Siri } from './bubbles/Siri';
import { Weather } from './bubbles/Weather';
import { SettingsBubble } from './bubbles/SettingsBubble';

const BUBBLES: Record<BubbleId, { Compact: () => JSX.Element; Detail: () => JSX.Element }> = {
  music: Music,
  clock: Clock,
  reminders: Reminders,
  siri: Siri,
  weather: Weather,
  settings: SettingsBubble,
};

const EASE = 'cubic-bezier(.2,.9,.22,1)';

/* ---------- Carte Liquid Glass ---------- */
function Card({ id, onOpen }: { id: BubbleId; onOpen: (id: BubbleId, el: HTMLElement) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const C = BUBBLES[id].Compact;
  const setLight = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div
      ref={ref}
      className={'card glass b-' + id}
      data-id={id}
      role="button"
      tabIndex={0}
      aria-label={'Ouvrir ' + BUBBLE_LABEL[id]}
      onPointerDown={(e) => {
        setLight(e);
        ref.current?.classList.add('pressed');
      }}
      onPointerMove={setLight}
      onPointerUp={() => ref.current?.classList.remove('pressed')}
      onPointerCancel={() => ref.current?.classList.remove('pressed')}
      onPointerLeave={() => ref.current?.classList.remove('pressed')}
      onClick={() => {
        haptic();
        if (ref.current) onOpen(id, ref.current);
      }}
    >
      <div className="card-sheen" />
      <div className="card-body">
        <C />
      </div>
    </div>
  );
}

/* ---------- Page détaillée (transition « zoom » depuis la carte) ---------- */
function DetailView({ id, from, onClose }: { id: BubbleId; from: DOMRect; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const D = BUBBLES[id].Detail;
  const closing = useRef(false);

  const flip = (rect: DOMRect) => {
    const el = ref.current!;
    const p = el.getBoundingClientRect();
    return `translate(${rect.left - p.left}px, ${rect.top - p.top}px) scale(${rect.width / p.width}, ${rect.height / p.height})`;
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.animate([{ transform: flip(from), opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: EASE });
    contentRef.current?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], {
      duration: 380,
      delay: 140,
      easing: EASE,
      fill: 'backwards',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    haptic();
    const el = ref.current;
    const card = document.querySelector<HTMLElement>(`.card[data-id="${id}"]`);
    if (!el || !card) return onClose();
    contentRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    const a = el.animate([{ transform: 'none', opacity: 1 }, { transform: flip(card.getBoundingClientRect()), opacity: 0.2 }], {
      duration: 380,
      easing: EASE,
      fill: 'forwards',
    });
    a.onfinish = onClose;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, onClose]);

  return (
    <div className="detail-layer" onClick={(e) => e.target === e.currentTarget && close()}>
      <div ref={ref} className="detail glass" role="dialog" aria-label={BUBBLE_LABEL[id]}>
        <header className="detail-head">
          <button className="back" onClick={close}>
            <IconChevron size={20} /> Tableau de bord
          </button>
          <h1>{BUBBLE_LABEL[id]}</h1>
          <span className="head-spacer" />
        </header>
        <div ref={contentRef} className="detail-content">
          <D />
        </div>
      </div>
    </div>
  );
}

/* ---------- Application ---------- */
export default function App() {
  const [settings, setSettingsRaw] = useLocalState<Settings>('settings', DEFAULT_SETTINGS, migrateSettings);
  const [reminders, setRemindersRaw] = useLocalState<Reminder[]>('reminders', []);
  const [open, setOpen] = useState<{ id: BubbleId; rect: DOMRect } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const deckRef = useRef<HTMLDivElement>(null);
  const weather = useWeather(settings.weatherConsent);
  const [photo, setPhotoState] = useState<string | null>(null);

  // Photo de fond (IndexedDB) + demande de stockage persistant : iOS ne l'effacera pas pour libérer de la place
  const [video, setVideoUrl] = useState<string | null>(null);
  useEffect(() => {
    loadPhoto().then(setPhotoState);
    loadVideo().then((b) => b && setVideoUrl(URL.createObjectURL(b)));
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  const setVideo = useCallback(async (blob: Blob | null) => {
    await saveVideo(blob);
    setVideoUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return blob ? URL.createObjectURL(blob) : null;
    });
  }, []);

  // Mode « fond seul » : appui long sur une zone vide → l'interface s'efface ; un toucher la fait revenir.
  const [immersive, setImmersive] = useState(false);
  const press = useRef<{ t: number; x: number; y: number } | null>(null);
  const cancelPress = () => {
    if (press.current) clearTimeout(press.current.t);
    press.current = null;
  };
  const onDashDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.card, button, a, input')) return;
    cancelPress();
    press.current = {
      x: e.clientX,
      y: e.clientY,
      t: window.setTimeout(() => {
        press.current = null;
        haptic();
        setImmersive(true);
      }, 550),
    };
  };
  const onDashMove = (e: React.PointerEvent) => {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress();
  };
  const setPhoto = useCallback(async (d: string | null) => {
    await savePhoto(d);
    setPhotoState(d);
  }, []);

  const toastTimer = useRef<number>();
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3600);
  }, []);

  const ctx: AppCtx = useMemo(
    () => ({
      settings,
      setSettings: (u) => setSettingsRaw((s) => migrateSettings(u(s))),
      reminders,
      setReminders: (u) => setRemindersRaw(u),
      toast,
      weather,
      photo,
      setPhoto,
      video,
      setVideo,
    }),
    [settings, reminders, toast, weather, photo, setPhoto, video, setVideo, setSettingsRaw, setRemindersRaw]
  );

  // Thème
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--accent', settings.accent);
    r.setProperty('--blur', settings.glassBlur + 'px');
    setHapticsEnabled(settings.haptics);
  }, [settings.accent, settings.glassBlur, settings.haptics]);

  // Alerte des rappels arrivés à échéance (pendant que l'app est ouverte)
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const due = reminders.filter((r) => r.due && !r.done && !r.notified && new Date(r.due).getTime() <= now);
      if (!due.length) return;
      for (const r of due) {
        toast('⏰ ' + r.text);
        if ('Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then((reg) => reg.showNotification('ARC · Rappel', { body: r.text, tag: r.id })).catch(() => {});
        }
      }
      haptic();
      setRemindersRaw((list) => list.map((r) => (due.some((d) => d.id === r.id) ? { ...r, notified: true } : r)));
    };
    check();
    const t = setInterval(check, 15000);
    return () => clearInterval(t);
  }, [reminders, toast, setRemindersRaw]);

  const visible = settings.order.filter((id) => settings.enabled[id]);
  const pages = Math.max(1, visible.length - 2);

  // Indicateurs de page + petit tic haptique à chaque carte franchie
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    let raf = 0;
    let lastIdx = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const first = deck.querySelector<HTMLElement>('.card');
        if (!first) return;
        const step = first.offsetWidth + parseFloat(getComputedStyle(deck).columnGap || '0');
        const idx = Math.min(pages - 1, Math.max(0, Math.round(deck.scrollLeft / step)));
        if (idx !== lastIdx) {
          lastIdx = idx;
          setPage(idx);
          haptic();
        }
      });
    };
    deck.addEventListener('scroll', onScroll, { passive: true });
    return () => deck.removeEventListener('scroll', onScroll);
  }, [pages]);

  const goTo = (i: number) => {
    const deck = deckRef.current;
    const first = deck?.querySelector<HTMLElement>('.card');
    if (!deck || !first) return;
    haptic();
    const step = first.offsetWidth + parseFloat(getComputedStyle(deck).columnGap || '0');
    deck.scrollTo({ left: i * step, behavior: 'smooth' });
  };

  return (
    <Ctx.Provider value={ctx}>
      <Background
        wallpaper={settings.wallpaper}
        speed={settings.animSpeed}
        intensity={settings.waveIntensity}
        blur={settings.bgBlur}
        dim={settings.bgDim}
        photo={photo}
        video={video}
        photoWaves={settings.photoWaves}
      />
      <main
        className={'dash' + (immersive ? ' immersive' : '')}
        onPointerDown={onDashDown}
        onPointerMove={onDashMove}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="brand">ARC</div>
        <div ref={deckRef} className="deck">
          {visible.map((id) => (
            <Card key={id} id={id} onOpen={(i, el) => setOpen({ id: i, rect: el.getBoundingClientRect() })} />
          ))}
          <div className="deck-end" aria-hidden="true" />
        </div>
        <nav className="dots" aria-label="Pages">
          {Array.from({ length: pages }).map((_, i) => (
            <button key={i} className={'dot' + (i === page ? ' on' : '')} aria-label={'Aller à la position ' + (i + 1)} onClick={() => goTo(i)} />
          ))}
        </nav>
      </main>
      <div className={'scrim' + (open ? ' on' : '')} aria-hidden="true" />
      {immersive && (
        <div
          className="immersive-catch"
          aria-label="Revenir au tableau de bord"
          onPointerDown={(e) => {
            e.preventDefault();
            haptic();
            setImmersive(false);
          }}
        />
      )}
      {open && <DetailView key={open.id} id={open.id} from={open.rect} onClose={() => setOpen(null)} />}
      <div className={'toast glass' + (toastMsg ? ' show' : '')} role="status">{toastMsg}</div>
    </Ctx.Provider>
  );
}
