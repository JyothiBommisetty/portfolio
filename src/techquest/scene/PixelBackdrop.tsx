import React, { useEffect, useRef } from 'react';

// Classic 4x4 Bayer ordered dithering matrix (normalized 0..15)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Muted sage-green & olive 16-bit palette (from luminous center glow to softly shaded edges)
const SAGE_PALETTE: [number, number, number][] = [
  [196, 204, 170], // 0: Soft pale sage atmospheric glow behind room
  [183, 191, 156], // 1: Light warm sage
  [167, 174, 139], // 2: Core muted sage (#A7AE8B)
  [152, 160, 125], // 3: Soft olive sage
  [136, 145, 111], // 4: Muted olive midtone
  [118, 127, 96],  // 5: Deeper olive shading
  [99, 109, 81],   // 6: Subtle dark olive edge vignette
];

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 1 | 2;
  color: string;
  phase: number;
  speed: number;
  baseAlpha: number;
}

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Renders a subtle, authentic 16-bit pixel-art sage & olive atmospheric backdrop
 * behind the 3D miniature diorama using classic 4x4 Bayer dithering and gentle
 * floating pixel particles.
 */
export const PixelBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const PIXEL_SCALE = 4; // Crisp 4x4 screen pixels per retro pixel
    let logicalW = 160;
    let logicalH = 90;
    let staticBuffer: HTMLCanvasElement | null = null;
    let particles: PixelParticle[] = [];

    const buildStaticBackdrop = (w: number, h: number) => {
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d', { alpha: false });
      if (!octx) return off;

      const img = octx.createImageData(w, h);
      const data = img.data;
      const maxIndex = SAGE_PALETTE.length - 1;
      const aspect = w / Math.max(1, h);

      for (let y = 0; y < h; y++) {
        const ny = y / Math.max(1, h - 1);
        for (let x = 0; x < w; x++) {
          const nx = x / Math.max(1, w - 1);

          // Elliptical radial distance centered slightly above vertical center (behind diorama)
          const dx = (nx - 0.5) * (aspect > 1 ? 1.04 : 1.12);
          const dy = (ny - 0.47) * (aspect > 1 ? 1.18 : 0.96);
          const distCenter = Math.sqrt(dx * dx + dy * dy);

          // Gentle warm atmospheric daylight lift from upper-left
          const lx = nx - 0.28;
          const ly = ny - 0.24;
          const upperGlow = Math.max(0, 1 - Math.sqrt(lx * lx + ly * ly) * 1.45) * 0.14;

          // Subtle pixel-art horizon / mist undulation (very faint, non-distracting)
          const wave =
            Math.sin(nx * 5.2 + 0.6) * 0.018 +
            Math.cos(ny * 4.4 - 0.4) * 0.015;

          // Map distance into continuous palette coordinate [0 .. maxIndex]
          // Keeps a luminous soft sage halo behind the diorama and darker olive pixel shading at edges
          const rawT = Math.max(
            0,
            Math.min(1, (distCenter - 0.06) / 0.72 - upperGlow + wave)
          );
          const shapedT = Math.pow(rawT, 1.08);

          // Subtle deterministic pixel grain (very low amplitude so texture stays calm)
          const grain = (hash2D(x, y) - 0.5) * 0.16;

          const scaled = shapedT * maxIndex + grain;
          const baseIdx = Math.max(0, Math.min(maxIndex, Math.floor(scaled)));
          const nextIdx = Math.min(maxIndex, baseIdx + 1);
          const frac = Math.max(0, Math.min(1, scaled - baseIdx));

          // Classic 16-bit 4x4 Bayer ordered dithering threshold
          const bayer = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
          const chosenIdx = frac > bayer ? nextIdx : baseIdx;
          let [r, g, b] = SAGE_PALETTE[chosenIdx];

          // Faint woven retro tile micro-speckle near the outer third for organic pixel depth
          if (rawT > 0.45 && (x & 3) === 1 && (y & 3) === 2 && hash2D(x >> 2, y >> 2) > 0.62) {
            r = Math.max(0, r - 4);
            g = Math.max(0, g - 4);
            b = Math.max(0, b - 3);
          }

          const idx = (y * w + x) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }

      octx.putImageData(img, 0, 0);
      return off;
    };

    const seedParticles = (w: number, h: number): PixelParticle[] => {
      const count = Math.max(20, Math.min(38, Math.floor((w * h) / 1900)));
      const colors = ['#E1E7C8', '#D1D9B6', '#C6CEAA', '#DCE0BC'];
      const list: PixelParticle[] = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.42) * 1.4,
          vy: -(0.75 + Math.random() * 1.45),
          size: Math.random() > 0.78 ? 2 : 1,
          color: colors[i % colors.length],
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.1,
          baseAlpha: 0.22 + Math.random() * 0.34,
        });
      }
      return list;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(320, rect.width || window.innerWidth);
      const cssH = Math.max(200, rect.height || window.innerHeight);
      logicalW = Math.max(120, Math.ceil(cssW / PIXEL_SCALE));
      logicalH = Math.max(80, Math.ceil(cssH / PIXEL_SCALE));

      canvas.width = logicalW;
      canvas.height = logicalH;
      ctx.imageSmoothingEnabled = false;

      staticBuffer = buildStaticBackdrop(logicalW, logicalH);
      particles = seedParticles(logicalW, logicalH);

      // Immediate crisp first paint
      ctx.drawImage(staticBuffer, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastRender = 0;
    const FRAME_INTERVAL = 1000 / 16; // Classic gentle 16 FPS retro drift, ultra-low CPU

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (now - lastRender < FRAME_INTERVAL) return;
      const dt = Math.min(0.12, (now - (lastRender || now)) / 1000);
      lastRender = now;

      if (!staticBuffer) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(staticBuffer, 0, 0);

      // Draw tiny floating pixel particles snapped to the integer pixel grid
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -3) {
            p.y = logicalH + 2;
            p.x = Math.random() * logicalW;
          }
          if (p.x < -3) p.x = logicalW + 2;
          if (p.x > logicalW + 3) p.x = -2;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(now * 0.0014 * p.speed + p.phase);
        const px = Math.round(p.x);
        const py = Math.round(p.y);

        ctx.globalAlpha = p.baseAlpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="tq-pixel-canvas pointer-events-none absolute inset-0 w-full h-full z-0"
    />
  );
};
