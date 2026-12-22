import React, {useEffect, useRef} from 'react';
import {NovaLogo} from './NovaLogo';

interface IntroSplashProps {
  onDone: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({onDone}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();
    const duration = 2300;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = 90;
    const pts = Array.from({length: count}, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        tx: Math.sin(phi) * Math.cos(theta),
        ty: Math.sin(phi) * Math.sin(theta),
        tz: Math.cos(phi),
        angle: Math.random() * Math.PI * 2,
        spread: 1.6 + Math.random() * 1.4,
      };
    });

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - Math.min(1, t / 0.55), 3);

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.fillStyle = '#070B14';
      ctx.fillRect(0, 0, w, h);

      const radius = Math.min(w, h) * 0.2;
      const rot = elapsed * 0.0011;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const mix = 1 + (1 - ease) * p.spread;
        const x3 = (p.tx * cosR - p.tz * sinR) * radius * mix;
        const y3 = p.ty * radius * mix;
        const z3 = (p.tx * sinR + p.tz * cosR) * radius * mix;
        const persp = 420 / (420 + z3);
        const sx = w / 2 + x3 * persp;
        const sy = h / 2 + y3 * persp;
        const alpha = Math.max(0.18, Math.min(0.95, (z3 + radius) / (radius * 2)));
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, 2.4 * persp), 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? `rgba(129,140,248,${alpha})` : `rgba(6,182,212,${alpha})`;
        ctx.fill();
      }

      if (elapsed >= duration) {
        onDone();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B14] text-slate-100"
      role="dialog"
      aria-label="NOVA LAB introduction"
    >
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />
      <div className="relative z-10 flex flex-col items-center text-center px-6 pointer-events-none">
        <NovaLogo className="w-16 h-16 mb-5 shadow-lg shadow-cyan-500/20" />
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
          NOVA LAB
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-cyan-300 font-medium tracking-wide">
          Explore. Experiment. Discover.
        </p>
        <p className="mt-1 text-xs text-slate-400">Created by Asher Abbas</p>
      </div>
      <button
        type="button"
        onClick={onDone}
        className="absolute bottom-8 z-20 min-h-[44px] px-6 py-2.5 rounded-lg border border-slate-700 bg-slate-900/80 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        Skip Intro
      </button>
    </div>
  );
};
