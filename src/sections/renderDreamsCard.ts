export interface RenderedCardResult {
  blob: Blob;
  url: string;
  file: File;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string | CanvasGradient,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 32;
  ctx.scale(s, s);
  ctx.translate(-16, -16);
  ctx.beginPath();
  ctx.moveTo(16, 28);
  ctx.bezierCurveTo(6, 21.5, 2, 15.2, 2, 10.6);
  ctx.bezierCurveTo(2, 6.1, 5.5, 3, 9.8, 3);
  ctx.bezierCurveTo(12.6, 3, 14.9, 4.5, 16, 6.7);
  ctx.bezierCurveTo(17.1, 4.5, 19.4, 3, 22.2, 3);
  ctx.bezierCurveTo(26.5, 3, 30, 6.1, 30, 10.6);
  ctx.bezierCurveTo(30, 15.2, 26, 21.5, 16, 28);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(0, 18);
  ctx.quadraticCurveTo(0, 0, 18, 0);
  ctx.lineTo(62, 0);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.moveTo(12, 42);
  ctx.lineTo(12, 22);
  ctx.quadraticCurveTo(12, 12, 22, 12);
  ctx.lineTo(42, 12);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(20, 20, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string | CanvasGradient,
  stroke?: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.beginPath();
  ctx.rect(-radius, -radius, radius * 2, radius * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = text.trim().split(/\s+/);
  if (!words.length || !words[0]) return [];
  const lines: string[] = [];
  let line = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines.push(clipped === rest ? rest : `${clipped}…`);
        return lines;
      }
    }
  }

  lines.push(line);
  return lines;
}

export async function renderDreamsCardPng(dreams: string[]): Promise<RenderedCardResult> {
  const items = dreams.map((d) => d.trim()).filter(Boolean);

  // Ensure custom self-hosted Arabic fonts are ready before painting
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1500)),
    ]);
  } catch {
    // continue with fallback fonts
  }

  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  // Background deep burgundy velvet gradient
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.22, 60, W * 0.5, H * 0.5, H * 0.85);
  bg.addColorStop(0, '#4e0d24');
  bg.addColorStop(0.42, '#220610');
  bg.addColorStop(0.78, '#100308');
  bg.addColorStop(1, '#070104');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Warm rose-gold ambient halo near header
  const halo = ctx.createRadialGradient(W * 0.5, 290, 20, W * 0.5, 290, 440);
  halo.addColorStop(0, 'rgba(244, 217, 166, 0.24)');
  halo.addColorStop(0.45, 'rgba(227, 105, 127, 0.14)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Soft bottom rose glow
  const botHalo = ctx.createRadialGradient(W * 0.5, H - 180, 10, W * 0.5, H - 180, 380);
  botHalo.addColorStop(0, 'rgba(227, 105, 127, 0.16)');
  botHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = botHalo;
  ctx.fillRect(0, 0, W, H);

  // Scattered subtle golden stardust (deterministic pseudo-random)
  let seed = 2027;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 64; i += 1) {
    const sx = 64 + rand() * (W - 128);
    const sy = 64 + rand() * (H - 128);
    const sr = 1 + rand() * 2.4;
    const sa = 0.16 + rand() * 0.45;
    ctx.fillStyle = i % 3 === 0 ? `rgba(255, 241, 207, ${sa})` : `rgba(244, 217, 166, ${sa * 0.7})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer metallic gold border
  const goldGrad = ctx.createLinearGradient(0, 0, W, H);
  goldGrad.addColorStop(0, 'rgba(255, 241, 207, 0.85)');
  goldGrad.addColorStop(0.35, 'rgba(227, 168, 147, 0.48)');
  goldGrad.addColorStop(0.68, 'rgba(244, 217, 166, 0.8)');
  goldGrad.addColorStop(1, 'rgba(162, 128, 122, 0.46)');

  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 44);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner fine pinstripe border
  drawRoundedRect(ctx, 68, 68, W - 136, H - 136, 32);
  ctx.strokeStyle = 'rgba(244, 217, 166, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Corner antique filigree brackets
  drawCornerFiligree(ctx, 90, 90, 1, 1, 'rgba(244, 217, 166, 0.78)');
  drawCornerFiligree(ctx, W - 90, 90, -1, 1, 'rgba(244, 217, 166, 0.78)');
  drawCornerFiligree(ctx, 90, H - 90, 1, -1, 'rgba(244, 217, 166, 0.78)');
  drawCornerFiligree(ctx, W - 90, H - 90, -1, -1, 'rgba(244, 217, 166, 0.78)');

  // Top center gold diamond clasp
  const claspGrad = ctx.createLinearGradient(W / 2 - 12, 36, W / 2 + 12, 60);
  claspGrad.addColorStop(0, '#fff1cf');
  claspGrad.addColorStop(1, '#e3a893');
  drawDiamond(ctx, W / 2, 48, 11, claspGrad, '#2a0712');

  // Header small kicker
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244, 217, 166, 0.8)';
  ctx.font = '500 26px "Norsal", "Cairo", sans-serif';
  ctx.fillText('كارت أمنياتنا للسنة الجديدة', W / 2, 152);

  // Ornamental divider under kicker
  const divGrad = ctx.createLinearGradient(W / 2 - 180, 0, W / 2 + 180, 0);
  divGrad.addColorStop(0, 'rgba(244, 217, 166, 0)');
  divGrad.addColorStop(0.5, 'rgba(244, 217, 166, 0.75)');
  divGrad.addColorStop(1, 'rgba(244, 217, 166, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 160, 184);
  ctx.lineTo(W / 2 - 22, 184);
  ctx.moveTo(W / 2 + 22, 184);
  ctx.lineTo(W / 2 + 160, 184);
  ctx.stroke();
  drawDiamond(ctx, W / 2, 184, 5.5, '#f4d9a6');

  // Hero 2027 crest
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.font = '700 148px "Galaxy", "Norsal", "Cairo", sans-serif';
  const yGrad = ctx.createLinearGradient(W / 2 - 240, 210, W / 2 + 240, 340);
  yGrad.addColorStop(0, '#f4d9a6');
  yGrad.addColorStop(0.36, '#fff4d8');
  yGrad.addColorStop(0.68, '#e3a893');
  yGrad.addColorStop(1, '#f4d9a6');
  ctx.shadowColor = 'rgba(244, 217, 166, 0.35)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = yGrad;
  ctx.fillText('2027', W / 2, 326);
  ctx.restore();

  // Subtitle
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f6e6e0';
  ctx.font = '400 38px "AmiraTypo", "Norsal", "Cairo", sans-serif';
  ctx.fillText('أحلامنا اللي هنحققها سوا إن شاء الله', W / 2, 396);

  // Subtle horizontal separator above dream rows
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(150, 438);
  ctx.lineTo(W - 150, 438);
  ctx.stroke();

  // Draw numbered dream rows dynamically sized for 1..6 items
  const listTop = 478;
  const listBottom = 1236;
  const availH = listBottom - listTop;
  const count = items.length;
  const gap = count >= 6 ? 18 : count >= 5 ? 24 : 32;
  const rowH = Math.min(132, Math.floor((availH - gap * Math.max(0, count - 1)) / Math.max(1, count)));
  const totalBlockH = count * rowH + Math.max(0, count - 1) * gap;
  const startY = listTop + Math.max(0, Math.floor((availH - totalBlockH) / 2));

  const cardX = 112;
  const cardW = W - 224;
  const fontSize = count >= 6 ? 30 : count >= 5 ? 32 : 36;

  items.forEach((text, i) => {
    const ry = startY + i * (rowH + gap);

    // Translucent velvet row card
    drawRoundedRect(ctx, cardX, ry, cardW, rowH, 22);
    const rowBg = ctx.createLinearGradient(cardX, ry, cardX + cardW, ry + rowH);
    rowBg.addColorStop(0, 'rgba(90, 15, 42, 0.44)');
    rowBg.addColorStop(0.55, 'rgba(34, 6, 16, 0.62)');
    rowBg.addColorStop(1, 'rgba(64, 11, 29, 0.48)');
    ctx.fillStyle = rowBg;
    ctx.fill();

    ctx.strokeStyle = 'rgba(244, 217, 166, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Gold right accent pill edge (start edge in RTL)
    drawRoundedRect(ctx, cardX + cardW - 9, ry + 18, 5, rowH - 36, 3);
    ctx.fillStyle = 'rgba(244, 217, 166, 0.72)';
    ctx.fill();

    // Gold numeral badge on the right side
    const badgeR = Math.min(28, rowH * 0.27);
    const badgeCx = cardX + cardW - 56;
    const badgeCy = ry + rowH / 2;
    drawDiamond(
      ctx,
      badgeCx,
      badgeCy,
      badgeR * 0.9,
      'rgba(244, 217, 166, 0.14)',
      'rgba(244, 217, 166, 0.78)',
    );

    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff1cf';
    ctx.font = '700 22px "Norsal", "Cairo", sans-serif';
    ctx.fillText(String(i + 1).padStart(2, '0'), badgeCx, badgeCy + 1);

    // Dream text wrapped RTL cleanly
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8eae4';
    ctx.font = `500 ${fontSize}px "Norsal", "Cairo", sans-serif`;

    const textRight = badgeCx - badgeR - 26;
    const maxTextW = textRight - (cardX + 34);
    const lines = wrapText(ctx, text, maxTextW, 2);
    const lineH = fontSize * 1.38;
    const blockH = (lines.length - 1) * lineH;
    const firstY = ry + rowH / 2 - blockH / 2;

    lines.forEach((line, li) => {
      ctx.fillText(line, textRight, firstY + li * lineH);
    });
  });

  // Footer signature area
  ctx.textBaseline = 'alphabetic';
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(220, 1278);
  ctx.lineTo(W - 220, 1278);
  ctx.stroke();

  const heartGrad = ctx.createLinearGradient(W / 2 - 18, 1300, W / 2 + 18, 1336);
  heartGrad.addColorStop(0, '#ff7a9a');
  heartGrad.addColorStop(1, '#e3697f');
  drawHeart(ctx, W / 2, 1326, 30, heartGrad);

  ctx.direction = 'rtl';
  ctx.font = '400 34px "AmiraTypo", "Norsal", "Cairo", sans-serif';
  ctx.fillStyle = '#f4d9a6';
  ctx.textAlign = 'left';
  ctx.fillText('وفاء', W / 2 + 34, 1336);
  ctx.textAlign = 'right';
  ctx.fillText('إسلام', W / 2 - 34, 1336);

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.font = '400 19px "Norsal", "Cairo", sans-serif';
  ctx.fillStyle = 'rgba(227, 176, 160, 0.64)';
  ctx.fillText('2027  •  OUR NEW YEAR DREAMS', W / 2, 1378);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to create image blob'))),
      'image/png',
      0.95,
    );
  });

  const url = URL.createObjectURL(blob);
  const file = new File([blob], 'dreams-2027-wafaa-eslam.png', { type: 'image/png' });
  return { blob, url, file };
}
