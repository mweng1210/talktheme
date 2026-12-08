// 이미지 생성·리사이즈·9-patch 처리
import { IMAGE_BY_KEY, toCss, shade, parseColor } from './model.js';

const imgCache = new Map();
export function loadImage(src) {
  if (imgCache.has(src)) return imgCache.get(src);
  const p = new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('이미지를 읽을 수 없어요'));
    im.src = src;
  });
  imgCache.set(src, p);
  return p;
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

export function drawFit(ctx, img, w, h, fit = 'cover', anchor = 'center') {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const s = fit === 'contain' ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);
  const dw = iw * s, dh = ih * s;
  const dx = (w - dw) / 2;
  const dy = anchor === 'top' ? 0 : (h - dh) / 2;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, dw, dh);
}

// 고품질 축소: 절반씩 단계적으로 줄임
export function resizeCanvas(src, w, h) {
  let cur = src, cw = src.width, ch = src.height;
  while (cw / 2 >= w && ch / 2 >= h) {
    const t = makeCanvas(cw / 2, ch / 2);
    const x = t.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, t.width, t.height);
    cur = t; cw = t.width; ch = t.height;
  }
  const out = makeCanvas(w, h);
  const o = out.getContext('2d'); o.imageSmoothingQuality = 'high';
  o.drawImage(cur, 0, 0, out.width, out.height);
  return out;
}

// ---- 아이콘 글리프 (24 단위) ----
const GLYPH = {
  friends: { fi: [0, 1], stroke: ['M12 12.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4z', 'M4 20.5c.6-3.9 3.9-6 8-6s7.4 2.1 8 6'] },
  chats: { fi: [0], stroke: ['M12 3.6c-5 0-9 3.2-9 7.3 0 2.5 1.5 4.7 3.9 6l-.8 3.5 3.6-2.2c.7.1 1.5.2 2.3.2 5 0 9-3.3 9-7.5s-4-7.3-9-7.3z'] },
  now: { fi: [0], stroke: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'], fill: ['M10.2 8.4v7.2l5.8-3.6z'] },
  shopping: { fi: [0], stroke: ['M5.2 8.2h13.6l-1.1 12.3H6.3z', 'M8.8 8.2V6.8a3.2 3.2 0 0 1 6.4 0v1.4'] },
  more: { fill: ['M6 13.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z', 'M12 13.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z', 'M18 13.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z'] },
  call: { fi: [0], stroke: ['M7 3.8h-2.2c-.8 0-1.4.7-1.3 1.5.8 7.6 6.9 13.7 14.5 14.5.8.1 1.5-.5 1.5-1.3v-2.3c0-.6-.4-1.1-1-1.2l-3.1-.7c-.5-.1-.9 0-1.2.4l-1.3 1.4a12.3 12.3 0 0 1-4.9-4.9l1.4-1.3c.4-.3.5-.8.4-1.2L9.1 5.6C9 5.1 8.5 4.7 8 4.7z'] },
  addFriend: { stroke: ['M10 11.6a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6z', 'M3 19.8c.5-3.6 3.4-5.5 7-5.5 1.6 0 3 .3 4.1 1', 'M18.5 13.5v6', 'M15.5 16.5h6'] },
};

function drawGlyph(ctx, name, x, y, size, color, filled) {
  const g = GLYPH[name]; if (!g) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(size / 24, size / 24);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.9;
  (g.stroke || []).forEach((d, i) => { const p = new Path2D(d); if (filled && (g.fi || []).includes(i)) ctx.fill(p); ctx.stroke(p); });
  if (filled && name === 'now') { ctx.fillStyle = 'rgba(255,255,255,.95)'; }
  (g.fill || []).forEach(d => ctx.fill(new Path2D(d)));
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Array.isArray(r) ? r : [r, r, r, r]; // tl,tr,br,bl
  ctx.beginPath();
  ctx.moveTo(x + rr[0], y);
  ctx.lineTo(x + w - rr[1], y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr[1]);
  ctx.lineTo(x + w, y + h - rr[2]); ctx.quadraticCurveTo(x + w, y + h, x + w - rr[2], y + h);
  ctx.lineTo(x + rr[3], y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr[3]);
  ctx.lineTo(x, y + rr[0]); ctx.quadraticCurveTo(x, y, x + rr[0], y);
  ctx.closePath();
}

// 말풍선: 1x 기준 40x35pt 캔버스에 그림 (scale 배율)
export function drawBubble(ctx, scale, { side, tail, fill, radius }) {
  const s = scale, W = 40, H = 35, T = 6;
  const r = Math.max(2, Math.min(16, radius));
  ctx.save(); ctx.scale(s, s);
  ctx.fillStyle = toCss(fill);
  if (side === 'me') {
    roundRect(ctx, 0, 0, W - T, H, [r, tail ? 2 : r, r, r]); ctx.fill();
    if (tail) { ctx.beginPath(); ctx.moveTo(W - T - 6, 0); ctx.lineTo(W, 0); ctx.quadraticCurveTo(W - 3, 3, W - T, 12); ctx.closePath(); ctx.fill(); }
  } else {
    roundRect(ctx, T, 0, W - T, H, [tail ? 2 : r, r, r, r]); ctx.fill();
    if (tail) { ctx.beginPath(); ctx.moveTo(T + 6, 0); ctx.lineTo(0, 0); ctx.quadraticCurveTo(3, 3, T, 12); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}

// 자동 생성 그리기 (w,h 크기에 맞게)
export function drawGenerated(ctx, key, w, h, theme, opts = {}) {
  const def = IMAGE_BY_KEY[key]; const c = theme.colors;
  const gen = def.gen; const on = !!def.on;
  if (gen in GLYPH && gen !== 'addFriend') {
    const size = Math.min(w, h) * 0.56;
    drawGlyph(ctx, gen, (w - size) / 2, (h - size) / 2, size, toCss(on ? c.tabIconActive : c.tabIcon), on);
  } else if (gen === 'bubble') {
    const fill0 = def.side === 'me' ? c.bubbleMeFill : c.bubbleYouFill;
    const fill = opts.selected ? shade(fill0, -0.08) : fill0;
    drawBubble(ctx, w / 40, { side: def.side, tail: def.tail, fill, radius: theme.bubble.radius });
  } else if (gen === 'bullet') {
    const r = w * 0.17;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    if (on) { ctx.fillStyle = toCss(c.passcodeText); ctx.fill(); }
    else { ctx.lineWidth = w * 0.035; ctx.strokeStyle = toCss(c.passcodeText); ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1; }
  } else if (gen === 'keypad') {
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = toCss(c.keypadPressedBg); ctx.fill();
  } else if (gen === 'addFriend') {
    const size = Math.min(w, h) * 0.62;
    drawGlyph(ctx, 'addFriend', (w - size) / 2, (h - size) / 2, size, toCss(on ? c.tabIconActive : c.title), false);
  } else if (gen === 'profile') {
    ctx.fillStyle = toCss(shade(c.bg, -0.1)); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = toCss(c.tabIcon);
    ctx.beginPath(); ctx.arc(w / 2, h * 0.4, w * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.92, w * 0.33, h * 0.3, 0, Math.PI, 0); ctx.fill();
  } else if (gen === 'themeIcon') {
    const layer = opts.layer || 'full';
    if (layer !== 'fg') { ctx.fillStyle = toCss(c.bg); ctx.fillRect(0, 0, w, h); }
    if (layer !== 'bg') {
      const k = layer === 'fg' ? 0.42 : 0.6;
      const bw = w * k, bh = bw * 35 / 40;
      ctx.save(); ctx.translate((w - bw) / 2, (h - bh) / 2);
      drawBubble(ctx, bw / 40, { side: 'me', tail: true, fill: c.bubbleMeFill, radius: theme.bubble.radius });
      ctx.restore();
    }
  } else if (gen === 'splash') {
    ctx.fillStyle = toCss(c.bg); ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    const bw = m * 0.22, bh = bw * 35 / 40;
    ctx.save(); ctx.translate((w - bw) / 2, h / 2 - bh);
    drawBubble(ctx, bw / 40, { side: 'me', tail: true, fill: c.bubbleMeFill, radius: theme.bubble.radius });
    ctx.restore();
    ctx.fillStyle = toCss(c.title); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.font = `700 ${Math.round(m * 0.05)}px "Pretendard", system-ui, sans-serif`;
    ctx.fillText(theme.meta.nameKo || theme.meta.name, w / 2, h / 2 + m * 0.04);
  }
}

// 슬롯을 w x h로 렌더링 (업로드 이미지 우선)
export async function renderSlot(theme, key, w, h, opts = {}) {
  const def = IMAGE_BY_KEY[key];
  const cv = makeCanvas(w, h); const ctx = cv.getContext('2d');
  const up = theme.images[key];
  if (up?.src) {
    const img = await loadImage(up.src);
    if (def.gen === 'bubble' || (opts.exact)) {
      const tmp = makeCanvas(img.naturalWidth, img.naturalHeight); tmp.getContext('2d').drawImage(img, 0, 0);
      if (opts.selected) darkenCanvas(tmp, 0.08);
      return resizeCanvas(tmp, w, h);
    }
    if (opts.layer === 'fg') return cv; // 업로드한 아이콘은 배경 레이어에 통째로
    const big = makeCanvas(Math.max(w, 1), Math.max(h, 1));
    drawFit(big.getContext('2d'), img, w, h, def.fit || 'contain', def.anchor || 'center');
    return big;
  }
  if (!def.gen) return null;
  drawGenerated(ctx, key, w, h, theme, opts);
  return cv;
}

function darkenCanvas(cv, amt) {
  const x = cv.getContext('2d');
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(0,0,0,${amt})`; x.fillRect(0, 0, cv.width, cv.height);
  x.globalCompositeOperation = 'source-over';
}

// 업로드된 말풍선의 원본 크기(@3x 기준)
export async function bubbleNaturalSize(theme, key) {
  const up = theme.images[key];
  if (up?.src) { const im = await loadImage(up.src); return [im.naturalWidth, im.naturalHeight]; }
  return [120, 105];
}

// ---- 9-patch ----
export function make9Patch(cv, { cap, insets, scale }) {
  const w = cv.width, h = cv.height;
  const out = makeCanvas(w + 2, h + 2); const x = out.getContext('2d');
  x.drawImage(cv, 1, 1);
  x.fillStyle = '#000000';
  const sx = Math.min(w - 1, Math.max(0, Math.round(cap[0] * scale)));
  const sy = Math.min(h - 1, Math.max(0, Math.round(cap[1] * scale)));
  const sl = Math.max(1, Math.round(scale));
  x.fillRect(1 + sx, 0, Math.min(sl, w - sx), 1);   // 위: 가로 늘림 구간
  x.fillRect(0, 1 + sy, 1, Math.min(sl, h - sy));   // 왼쪽: 세로 늘림 구간
  const [t, l, b, r] = insets.map(v => Math.round(v * scale));
  const px0 = Math.min(w - 1, l), px1 = Math.max(px0 + 1, w - r);
  const py0 = Math.min(h - 1, t), py1 = Math.max(py0 + 1, h - b);
  x.fillRect(1 + px0, h + 1, px1 - px0, 1);        // 아래: 내용 영역
  x.fillRect(w + 1, 1 + py0, 1, py1 - py0);        // 오른쪽: 내용 영역
  return out;
}

export function parse9Patch(img) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const cv = makeCanvas(w, h); const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h).data;
  const black = (px, py) => { const i = (py * w + px) * 4; return d[i + 3] > 200 && d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60; };
  const run = (len, f) => { let s = -1, e = -1; for (let i = 1; i < len - 1; i++) if (f(i)) { if (s < 0) s = i; e = i; } return [s, e]; };
  const top = run(w, i => black(i, 0)), left = run(h, i => black(0, i));
  const bot = run(w, i => black(i, h - 1)), right = run(h, i => black(w - 1, i));
  const inner = makeCanvas(w - 2, h - 2); inner.getContext('2d').drawImage(cv, -1, -1);
  const cw = w - 2, ch = h - 2;
  const scale = 3;
  const cap = [top[0] > 0 ? (top[0] - 1) / scale : cw / 2 / scale, left[0] > 0 ? (left[0] - 1) / scale : ch / 2 / scale].map(v => Math.round(v));
  let insets = null;
  if (bot[0] > 0 && right[0] > 0) insets = [(right[0] - 1), (bot[0] - 1), ch - right[1], cw - bot[1]].map(v => v / scale);
  return { canvas: inner, cap, insets };
}

export function canvasToBlob(cv) {
  return new Promise(res => cv.toBlob(b => res(b), 'image/png'));
}

export function fileToDataURL(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
}

export { parseColor };
