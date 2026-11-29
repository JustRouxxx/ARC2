import { useEffect, useRef } from 'react';

/**
 * Vidéo en boucle sans à-coup.
 * L'attribut « loop » de Safari marque souvent une micro-pause au retour au début.
 * Ici, deux lecteurs alternent : juste avant la fin, le second repart de zéro
 * et apparaît en fondu par-dessus le premier. La jonction est invisible.
 */
export function LoopVideo({ src, style }: { src: string; style?: React.CSSProperties }) {
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vids = [aRef.current!, bRef.current!];
    let cur = 0;
    let switching = false;
    let raf = 0;
    let timer = 0;

    vids.forEach((v, i) => {
      // Muet obligatoire pour la lecture automatique sur iOS (React ne pose pas l'attribut lui-même)
      v.muted = true;
      v.defaultMuted = true;
      v.setAttribute('muted', '');
      v.style.opacity = i === 0 ? '1' : '0';
      v.style.zIndex = i === 0 ? '1' : '0';
    });
    const play = (v: HTMLVideoElement) => v.play().catch(() => {});
    play(vids[0]);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const v = vids[cur];
      const d = v.duration;
      if (!d || !isFinite(d) || switching || v.paused) return;
      const fade = Math.min(0.6, d / 4);
      if (v.currentTime >= d - fade - 0.05) {
        switching = true;
        const n = vids[1 - cur];
        n.currentTime = 0;
        play(n);
        n.style.transition = 'none';
        n.style.opacity = '0';
        n.style.zIndex = '2';
        v.style.zIndex = '1';
        requestAnimationFrame(() => {
          n.style.transition = `opacity ${fade}s linear`;
          n.style.opacity = '1';
        });
        timer = window.setTimeout(() => {
          v.pause();
          v.style.opacity = '0';
          cur = 1 - cur;
          switching = false;
        }, fade * 1000 + 80);
      }
    };
    raf = requestAnimationFrame(tick);

    // Pause quand l'app est en arrière-plan ; reprise au retour ou au premier toucher
    // (le mode Économie d'énergie d'iOS peut bloquer la lecture automatique).
    const resume = () => {
      const v = vids[cur];
      if (v.paused && !document.hidden) play(v);
    };
    const onVis = () => (document.hidden ? vids.forEach((v) => v.pause()) : resume());
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointerdown', resume, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointerdown', resume);
    };
  }, [src]);

  return (
    <div className="bg-video" style={style}>
      <video ref={aRef} src={src} muted playsInline autoPlay preload="auto" disablePictureInPicture />
      <video ref={bRef} src={src} muted playsInline preload="auto" disablePictureInPicture />
    </div>
  );
}
