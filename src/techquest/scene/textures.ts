import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createStoneTileTexture(darkMode = false): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  // Warm mortar / wood seam background
  ctx.fillStyle = darkMode ? '#2C261F' : '#7E5A3B';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const size = 512 / tiles;
  const palette = darkMode
    ? ['#433D34', '#4B4439', '#3E3830', '#4F473C']
    : ['#C49B70', '#CCA378', '#BA9167', '#C79F74'];

  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const idx = (x * 7 + y * 13) % palette.length;
      const px = x * size + 5;
      const py = y * size + 5;
      const w = size - 10;
      const h = size - 10;

      // Rounded-corner beveled tile look
      ctx.fillStyle = palette[idx];
      ctx.beginPath();
      ctx.roundRect(px, py, w, h, 10);
      ctx.fill();

      // Subtle warm wood/terracotta grain lines
      ctx.strokeStyle = darkMode ? 'rgba(20,16,12,0.16)' : 'rgba(105, 62, 26, 0.14)';
      ctx.lineWidth = 2;
      const horizontal = (x + y) % 2 === 0;
      for (let g = 14; g < w - 10; g += 18) {
        ctx.beginPath();
        if (horizontal) {
          ctx.moveTo(px + 8, py + g);
          ctx.lineTo(px + w - 8, py + g);
        } else {
          ctx.moveTo(px + g, py + 8);
          ctx.lineTo(px + g, py + h - 8);
        }
        ctx.stroke();
      }

      // Soft warm top-left bevel highlight
      ctx.strokeStyle = 'rgba(255, 240, 212, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(px + 2, py + 2, w - 4, h - 4, 8);
      ctx.stroke();
    }
  }
  return finalizeTexture(canvas, 3.5, 3.5);
}

export function createWoodTexture(base = '#9C6335', grain = '#744520'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grain;
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(y * 0.22) * 3.5, 170, y - Math.cos(y * 0.17) * 3.5, 256, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 232, 196, 0.08)';
  for (let y = 4; y < 256; y += 18) {
    ctx.fillRect(0, y, 256, 3);
  }
  return finalizeTexture(canvas, 1, 1);
}

export function createRugTexture(accent = '#465826', border = '#D29A41'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 320);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle woven fabric texture
  ctx.fillStyle = 'rgba(255, 240, 200, 0.07)';
  for (let y = 0; y < 320; y += 5) {
    for (let x = 0; x < 512; x += 10) {
      ctx.fillRect(x + (y % 10 === 0 ? 0 : 5), y, 4, 2);
    }
  }

  // Outer golden border
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 476, 284);

  // Inner cream accent stitch
  ctx.strokeStyle = 'rgba(246, 227, 197, 0.52)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(38, 38, 436, 244);
  ctx.setLineDash([]);

  // Center warm geometric motif
  ctx.strokeStyle = 'rgba(245, 184, 65, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 78);
  ctx.lineTo(356, 160);
  ctx.lineTo(256, 242);
  ctx.lineTo(156, 160);
  ctx.closePath();
  ctx.stroke();

  return finalizeTexture(canvas, 1, 1);
}

export function createCrtScreenTexture(
  mode: 'online' | 'offline' | 'alert' | 'ai' | 'archive'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 192);
  const bg = mode === 'alert' ? '#2A0F0E' : mode === 'offline' ? '#16241C' : '#0E2D1C';
  const fg =
    mode === 'alert'
      ? '#FF6B57'
      : mode === 'offline'
        ? '#73A685'
        : mode === 'ai'
          ? '#FBBF24'
          : mode === 'archive'
            ? '#6EE7B7'
            : '#5EF289';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 192);

  // CRT phosphor vignette
  const grad = ctx.createRadialGradient(128, 96, 15, 128, 96, 145);
  grad.addColorStop(0, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  for (let y = 0; y < 192; y += 5) {
    ctx.fillRect(0, y, 256, 2);
  }

  ctx.fillStyle = fg;
  ctx.font = 'bold 17px monospace';
  if (mode === 'offline') {
    ctx.fillText('> LINK: OFFLINE', 20, 46);
    ctx.fillStyle = 'rgba(115,166,133,0.65)';
    ctx.fillRect(20, 66, 152, 8);
    ctx.fillRect(20, 86, 114, 8);
    ctx.fillRect(20, 106, 180, 8);
    ctx.fillStyle = '#F5B841';
    ctx.fillText('CHECK SWITCH PORT', 20, 148);
  } else if (mode === 'alert') {
    ctx.fillText('! SECURITY ALERT !', 22, 50);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 70, 208, 86);
    ctx.fillText('SHIELD NEEDED', 48, 120);
  } else if (mode === 'ai') {
    ctx.fillText('> AI VISION LAB', 20, 46);
    ctx.fillRect(20, 68, 180, 10);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(20, 92, 130, 10);
    ctx.fillStyle = '#52E07A';
    ctx.fillRect(20, 116, 196, 10);
    ctx.fillText('CAT / DOG MODEL', 20, 158);
  } else if (mode === 'archive') {
    ctx.fillText('> ARCHIVE DB #402', 18, 46);
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(20, 68 + i * 24, 190 - i * 18, 10);
    }
  } else {
    ctx.fillText('> NET: ONLINE', 20, 44);
    ctx.fillRect(20, 64, 190, 9);
    ctx.fillRect(20, 84, 148, 9);
    ctx.fillRect(20, 104, 174, 9);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(20, 132, 132, 14);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('SIGNAL OK', 20, 168);
  }

  return finalizeTexture(canvas, 1, 1);
}

export function createWorldMapTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 320);
  ctx.fillStyle = '#F1DFC0';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#8F6234';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 300);

  ctx.fillStyle = '#B8844A';
  const blobs = [
    [110, 115, 58, 42],
    [140, 200, 32, 50],
    [255, 105, 42, 32],
    [265, 185, 44, 52],
    [355, 115, 76, 48],
    [400, 220, 38, 28],
  ];
  blobs.forEach(([x, y, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = '#2E4A43';
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(115, 115);
  ctx.quadraticCurveTo(190, 70, 255, 105);
  ctx.quadraticCurveTo(310, 130, 360, 115);
  ctx.stroke();

  // Golden node pins
  ctx.fillStyle = '#B65721';
  [
    [115, 115],
    [255, 105],
    [360, 115],
  ].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  return finalizeTexture(canvas, 1, 1);
}

export function createPegboardTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#EDE0CA';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#A89477';
  for (let y = 20; y < 245; y += 26) {
    for (let x = 20; x < 245; x += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(canvas, 1, 1);
}

export function createPosterTexture(variant: 'network' | 'retro' | 'blueprint'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 320);
  if (variant === 'network') {
    ctx.fillStyle = '#263C35';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#E8D5B5';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 228, 292);
    ctx.fillStyle = '#F5B841';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAB NET', 128, 66);
    // Diagram boxes
    ctx.strokeStyle = '#F6E3C5';
    ctx.lineWidth = 4;
    ctx.strokeRect(86, 98, 84, 38);
    ctx.strokeRect(36, 212, 68, 38);
    ctx.strokeRect(152, 212, 68, 38);
    ctx.beginPath();
    ctx.moveTo(128, 136);
    ctx.lineTo(128, 174);
    ctx.moveTo(70, 174);
    ctx.lineTo(186, 174);
    ctx.moveTo(70, 174);
    ctx.lineTo(70, 212);
    ctx.moveTo(186, 174);
    ctx.lineTo(186, 212);
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(128, 174, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'retro') {
    ctx.fillStyle = '#F2DEC0';
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = '#B65721';
    ctx.beginPath();
    ctx.arc(128, 142, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5B841';
    ctx.beginPath();
    ctx.arc(128, 142, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2E4A43';
    ctx.fillRect(28, 228, 200, 18);
    ctx.fillRect(58, 258, 140, 12);
  } else {
    ctx.fillStyle = '#223B45';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = 'rgba(246,227,197,0.18)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 0; y < 320; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#F6E3C5';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 72, 160, 120);
    ctx.beginPath();
    ctx.arc(128, 132, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F5B841';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TECHQUEST LAB', 128, 245);
  }
  return finalizeTexture(canvas, 1, 1);
}

export function createClockFaceTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#F6E8CE';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6B4220';
  ctx.lineWidth = 10;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 84 : 96;
    ctx.strokeStyle = i % 3 === 0 ? '#3B2314' : '#8A633C';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
    ctx.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 1, 1);
}

export function createChalkboardTexture(variant: 'network' | 'ai' | 'security'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(384, 240);
  ctx.fillStyle = '#24352B';
  ctx.fillRect(0, 0, 384, 240);

  ctx.strokeStyle = '#E8DFC5';
  ctx.fillStyle = '#E8DFC5';
  ctx.lineWidth = 5;

  if (variant === 'network') {
    ctx.strokeRect(60, 44, 80, 38);
    ctx.strokeRect(24, 152, 66, 36);
    ctx.strokeRect(110, 152, 66, 36);
    ctx.beginPath();
    ctx.moveTo(100, 82);
    ctx.lineTo(100, 118);
    ctx.moveTo(57, 118);
    ctx.lineTo(143, 118);
    ctx.moveTo(57, 118);
    ctx.lineTo(57, 152);
    ctx.moveTo(143, 118);
    ctx.lineTo(143, 152);
    ctx.stroke();

    const wx = 290;
    const wy = 165;
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.fill();
    [32, 56, 80].forEach((r) => {
      ctx.beginPath();
      ctx.arc(wx, wy, r, Math.PI * 1.25, Math.PI * 1.75);
      ctx.stroke();
    });
  } else if (variant === 'ai') {
    const cols = [75, 192, 310];
    const ys = [
      [70, 120, 170],
      [85, 155],
      [120],
    ];
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(232, 223, 197, 0.55)';
    for (let c = 0; c < 2; c++) {
      for (const y1 of ys[c]) {
        for (const y2 of ys[c + 1]) {
          ctx.beginPath();
          ctx.moveTo(cols[c], y1);
          ctx.lineTo(cols[c + 1], y2);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#F5B841';
    for (let c = 0; c < 3; c++) {
      for (const y of ys[c]) {
        ctx.beginPath();
        ctx.arc(cols[c], y, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(192, 38);
    ctx.lineTo(266, 66);
    ctx.lineTo(252, 154);
    ctx.lineTo(192, 202);
    ctx.lineTo(132, 154);
    ctx.lineTo(118, 66);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#52E07A';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAFE', 192, 130);
  }

  return finalizeTexture(canvas, 1, 1);
}
