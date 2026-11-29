import { useEffect, useRef } from 'react';
import { WALLPAPERS, type Wallpaper } from '../lib/settings';
import { LoopVideo } from './LoopVideo';

interface Props {
  wallpaper: Wallpaper;
  speed: number;
  intensity: number;
  blur: number;
  dim: number;
  photo: string | null;
  video: string | null;
  photoWaves: boolean;
}

/**
 * Fond d'écran : vagues lumineuses façon macOS, ou photo de la galerie.
 * Les vagues sont dessinées sur un petit canvas puis adoucies par un flou GPU
 * (effet de profondeur, « lointain »), ce qui supprime toute pixellisation
 * tout en restant économe pour l'iPhone 12.
 */
export function Background({ wallpaper, speed, intensity, blur, dim, photo, video, photoWaves }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const isPhoto = wallpaper === 'photo' && !!photo;
  const isVideo = wallpaper === 'video' && !!video;
  const custom = wallpaper === 'photo' || wallpaper === 'video';
  const hasMedia = isPhoto || isVideo;
  const showWaves = custom ? photoWaves || !hasMedia : wallpaper !== 'black';
  const waveWallpaper: Wallpaper = custom ? 'aurora' : wallpaper;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !showWaves) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const colors = WALLPAPERS.find((w) => w.id === waveWallpaper)?.colors ?? [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const effSpeed = reduce ? 0 : speed;
    const SCALE = 0.33;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let t = Math.random() * 1000;

    const resize = () => {
      w = Math.max(64, Math.round(window.innerWidth * SCALE));
      h = Math.max(64, Math.round(window.innerHeight * SCALE));
      canvas.width = w;
      canvas.height = h;
      draw();
    };

    // Chaque vague : position, amplitude, fréquence, vitesse, épaisseur, couleurs
    const waves = [
      { y: 0.62, a: 0.14, f: 1.3, s: 0.05, th: 0.30, c: [0, 1], p: 0 },
      { y: 0.48, a: 0.18, f: 0.9, s: -0.035, th: 0.22, c: [1, 3], p: 2 },
      { y: 0.74, a: 0.10, f: 1.8, s: 0.045, th: 0.20, c: [2, 0], p: 4 },
      { y: 0.36, a: 0.12, f: 1.1, s: 0.028, th: 0.14, c: [3, 2], p: 1 },
    ];

    function draw() {
      if (!ctx) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      if (!colors.length) return;
      ctx.globalCompositeOperation = 'lighter';
      const portrait = h > w;
      for (const wv of waves) {
        const g = ctx.createLinearGradient(0, 0, w, h * 0.4);
        g.addColorStop(0, colors[wv.c[0]] + '00');
        g.addColorStop(0.35, colors[wv.c[0]]);
        g.addColorStop(0.7, colors[wv.c[1]]);
        g.addColorStop(1, colors[wv.c[1]] + '00');
        ctx.globalAlpha = 0.78 * intensity;
        ctx.fillStyle = g;
        ctx.beginPath();
        const steps = 48;
        const amp = wv.a * h * (portrait ? 0.6 : 0.85);
        const top: [number, number][] = [];
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * w;
          const u = i / steps;
          const y =
            wv.y * h +
            Math.sin(u * Math.PI * 2 * wv.f + t * wv.s * 6 + wv.p) * amp +
            Math.sin(u * Math.PI * 3.1 - t * wv.s * 4 + wv.p * 1.7) * amp * 0.35;
          top.push([x, y]);
        }
        ctx.moveTo(top[0][0], top[0][1]);
        for (const [x, y] of top) ctx.lineTo(x, y);
        for (let i = steps; i >= 0; i--) {
          const [x, y] = top[i];
          const u = i / steps;
          const th = wv.th * h * (0.55 + 0.45 * Math.sin(u * Math.PI * 1.5 + t * wv.s * 3 + wv.p));
          ctx.lineTo(x, y + th);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      if (ts - last < 33) return; // ~30 i/s, largement suffisant pour des vagues lentes
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0;
      last = ts;
      t += dt * effSpeed;
      draw();
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!document.hidden && effSpeed > 0) raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    if (effSpeed > 0) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [waveWallpaper, showWaves, speed, intensity]);

  // Le canvas est toujours un peu flouté (≥ 10 px) : c'est ce qui le rend doux et lointain.
  const waveBlur = Math.max(10, blur);
  return (
    <div className="bg" aria-hidden="true">
      {isPhoto && (
        <div
          className="bg-photo"
          style={{
            backgroundImage: `url(${photo})`,
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
            transform: blur > 0 ? `scale(${1 + Math.min(0.25, blur / 160)})` : undefined,
          }}
        />
      )}
      {isVideo && (
        <LoopVideo
          src={video!}
          style={{
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
            transform: blur > 0 ? `scale(${1 + Math.min(0.25, blur / 160)})` : undefined,
          }}
        />
      )}
      {showWaves && (
        <canvas
          ref={ref}
          className={'bg-canvas' + (hasMedia ? ' over-photo' : '')}
          style={{ filter: `blur(${waveBlur}px)`, transform: `scale(${1.08 + waveBlur / 300})` }}
        />
      )}
      <div className="bg-dim" style={{ opacity: dim }} />
      <div className="bg-vignette" />
    </div>
  );
}
