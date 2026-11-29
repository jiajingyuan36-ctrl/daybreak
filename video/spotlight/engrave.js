// 白线版画（刮画）画法：黑底上的象牙白刻线，明暗只靠线的疏密和粗细。
// 规则：没有渐变、没有发光（唯一例外是手机屏幕那一条边）；光照不到的地方不画线；
// 线宽三级（主轮廓收尖 / 排线 / 发丝细节）；同色同宽的线段合并成一次描边。
// 琥珀色只给对焦框和她胸口那块咖啡渍。
import { hash, clamp, lerp, noise1 } from './motion.js';

export const INK = '237,230,216';       // 象牙白
export const INK_COLD = '226,233,240';  // 被手机照到的线
export const INK_WARM = '242,226,198';  // 暖光下的线
export const AMBER_RGB = '232,176,74';
const GAP = 4.2;                        // 线距下限（像素），防止压缩后糊成一片
const LW = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('lw')) || 1;

// ── 线段收集器 ───────────────────────────────────────────
export function Batch() {
  const buckets = new Map();
  return {
    seg(x1, y1, x2, y2, w, a, rgb) {
      if (a < 0.03 || w < 0.15) return;
      const wi = Math.round(w * 8), ai = Math.round(clamp(a) * 12);
      const key = rgb + '|' + wi + '|' + ai;
      let b = buckets.get(key); if (!b) buckets.set(key, b = { w: wi / 8, a: ai / 12, rgb, pts: [] });
      b.pts.push(x1, y1, x2, y2);
    },
    flush(ctx) {
      ctx.save(); ctx.lineCap = 'round';
      for (const b of buckets.values()) {
        ctx.strokeStyle = `rgba(${b.rgb},${b.a})`; ctx.lineWidth = b.w; ctx.beginPath();
        const p = b.pts; for (let i = 0; i < p.length; i += 4) { ctx.moveTo(p[i], p[i + 1]); ctx.lineTo(p[i + 2], p[i + 3]); }
        ctx.stroke();
      }
      ctx.restore(); buckets.clear();
    },
  };
}

// 一条折线按亮度描：亮处粗、实；暗处细、淡直到消失。reveal：只画前面这一段（0..1，「刻出来」的动画）
export function strokeLit(B, pts, light, { wMin = 0.35, wMax = 1.5, rgb = INK_COLD, taper = true, ambient = 0, gain = 1, reveal = 1, alpha = 1 } = {}) {
  const n = pts.length / 2, last = Math.floor((n - 1) * clamp(reveal));
  for (let i = 0; i < last; i++) {
    const x1 = pts[i * 2], y1 = pts[i * 2 + 1], x2 = pts[i * 2 + 2], y2 = pts[i * 2 + 3];
    let L = Math.max(ambient, light((x1 + x2) / 2, (y1 + y2) / 2)) * gain;
    if (taper) { const u = (i + 0.5) / (n - 1); L *= Math.min(1, Math.sin(Math.PI * u) * 1.6); }
    if (L < 0.05) continue;
    B.seg(x1, y1, x2, y2, lerp(wMin, wMax, clamp(L)) * LW, clamp(L * 1.8) * alpha, rgb);
  }
}
const poly = (n, f) => { const p = []; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); p.push(x, y); } return p; };

// ── 姿势库 ───────────────────────────────────────────────
const POSES = [
  { hd: [0, -30], tilt: 0.05, bow: 0.8, sh: 1.0, lean: 0, ph: [2, 30], pk: 1.0 },
  { hd: [-4, -32], tilt: -0.12, bow: 0.4, sh: 0.95, lean: -4, ph: [-2, 6], pk: 1.15 },
  { hd: [14, -6], tilt: 0.9, bow: 1.0, sh: 1.1, lean: 10, ph: [36, 22], pk: 0.85 },
  { hd: [0, -36], tilt: -0.05, bow: 0.1, sh: 1.05, lean: 0, ph: [8, 42], pk: 0.75 },
  { hd: [-10, -30], tilt: -0.25, bow: 0.5, sh: 0.75, lean: -8, ph: [-18, 28], pk: 0.95 },
  { hd: [8, -29], tilt: 0.35, bow: 0.6, sh: 0.95, lean: 6, ph: [10, 30], pk: 0.9 },
  { hd: [0, -24], tilt: 0.0, bow: 0.9, sh: 0.85, lean: 0, ph: [0, 22], pk: 1.05 },
  { hd: [12, -31], tilt: 0.2, bow: 0.5, sh: 1.0, lean: 8, ph: [34, 34], pk: 0.6 },
];

export function buildRoom(W, H) {
  const ROWS = 8, top = H * 0.15, bot = H * 0.70;
  const people = [];
  for (let r = 0; r < ROWS; r++) {
    const k = r / (ROWS - 1), y = top + Math.pow(k, 1.35) * (bot - top), s = 0.36 + 0.9 * k;
    const gap = 205 * s, n = Math.ceil(W * 1.35 / gap);
    for (let i = 0; i < n; i++) {
      const x = W / 2 + (i - (n - 1) / 2) * gap + (hash(r * 37 + i, 3) - 0.5) * gap * 0.35;
      if (Math.abs(x - W / 2) < 120 * s) continue;
      if (hash(r * 53 + i, 8) < 0.2) continue;
      const pose = POSES[Math.floor(hash(r * 71 + i, 4) * POSES.length)];
      people.push({ id: people.length, r, x, y: y + (hash(i, r * 3) - 0.5) * 10 * s, s: s * (0.92 + hash(i, r + 5) * 0.16), pose, flip: hash(i, r + 11) < 0.5 ? -1 : 1 });
    }
  }
  const hk = 4.6 / (ROWS - 1);
  const her = { x: W / 2, y: top + Math.pow(hk, 1.35) * (bot - top), s: 0.36 + 0.9 * hk };
  her.top = her.y - 210 * her.s * 1.05;
  return { people, her, W, H };
}
// 头的位置（世界坐标），叠加层用
export function headOf(p, look = 0, tx = 0) {
  const s = p.s, P = p.pose, f = p.flip;
  let hx = p.x + P.hd[0] * s * f, hy = p.y + (P.hd[1] + P.bow * 6) * s;
  if (look > 0) { const dx = clamp((tx - hx) / 300, -1, 1); hx = lerp(hx, p.x + dx * 8 * s, look); hy = lerp(hy, p.y - 34 * s, look); }
  return [hx, hy, 25 * p.s];
}

// ── 一个坐着的人 ───────────────────────────────────────────
// o.phone 手机亮度；o.look 转头看她；o.warm 额外的暖光；o.hair 抬手压刘海；o.blush 脸更亮（刚回错消息）
function drawSeated(B, p, o) {
  const s = p.s, P = p.pose, f = p.flip, look = o.look || 0;
  const [hx, hy] = headOf(p, look, o.tx);
  const rx = 21 * s, ry = 25 * s, rot = lerp(P.tilt * f, 0, look);
  const px = p.x + P.ph[0] * s * f, py = p.y + P.ph[1] * s, sig = 30 * s * P.pk * (1 + (o.blush || 0) * 0.35);
  const pk = P.pk * (o.phone ?? 1) * (1 + (o.blush || 0) * 0.5);
  const phoneL = (x, y) => { const dx = x - px, dy = y - py; const up = dy < 0 ? 1 : Math.exp(-dy / (7 * s)); const d2 = dx * dx * 1.4 + (dy < 0 ? dy * dy * 0.55 : dy * dy); return pk * up * Math.exp(-d2 / (2 * sig * sig)); };
  const light = o.warm ? (x, y) => Math.max(phoneL(x, y), o.warm(x, y)) : phoneL;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const tr = (x, y) => [hx + x * cr - y * sr, hy + x * sr + y * cr];
  const faceLit = (x, y) => {
    const lx = (x - hx) * cr + (y - hy) * sr, ly = -(x - hx) * sr + (y - hy) * cr;
    const v = ly / ry, below = clamp((v + 0.15) / 0.9) * (1 - 0.35 * Math.abs(lx / rx));
    return light(x, y) * lerp(below, 0.8, look * 0.6);
  };
  const hg = Math.max(GAP, 4.2 * s), nLon = Math.floor(2 * rx / hg);
  for (let j = 1; j < nLon; j++) { const u = -1 + 2 * j / nLon;
    strokeLit(B, poly(16, k => { const v = -0.2 + 1.2 * k; const w = Math.sqrt(Math.max(0, 1 - v * v)); return tr(u * rx * w, v * ry); }), faceLit, { wMin: 0.3, wMax: 1.2 }); }
  strokeLit(B, poly(24, k => { const a = Math.PI * (0.05 + 0.9 * k); return tr(Math.cos(a) * rx, Math.sin(a) * ry); }), (x, y) => faceLit(x, y) * 1.4, { wMin: 0.35, wMax: 1.7 });
  for (let k = 0; k < 5; k++) { const a0 = Math.PI * (1.1 + k * 0.2);
    strokeLit(B, poly(10, u => { const a = a0 + u * 0.5; return tr(Math.cos(a) * rx * 1.02, Math.sin(a) * ry * 1.02); }), (x, y) => (o.amb ?? 0.06) + light(x, y) * 0.25, { wMin: 0.25, wMax: 0.6 }); }
  const sh = 58 * s * P.sh, lean = P.lean * s * f, bg = Math.max(GAP, 5.2 * s), nb = Math.floor(70 * s / bg);
  for (let j = 0; j < nb; j++) { const yo = 10 * s + j * bg, wid = sh * (0.55 + 0.45 * Math.min(1, (j * bg) / (24 * s)));
    strokeLit(B, poly(22, k => { const u = -1 + 2 * k; return [p.x + lean * (j / nb) + u * wid, p.y + yo + 26 * s * Math.pow(Math.abs(u), 1.7)]; }), light, { wMin: 0.3, wMax: 1.25 }); }
  strokeLit(B, poly(30, k => { const u = -1 + 2 * k; return [p.x + u * sh, p.y + 4 * s + 30 * s * Math.pow(Math.abs(u), 1.6)]; }),
    (x, y) => light(x, y) * 1.3 + (o.amb ?? 0.05) * Math.exp(-((x - p.x) ** 2) / (2 * (40 * s) ** 2)), { wMin: 0.3, wMax: 1.6 });
  if ((o.phone ?? 1) > 0.05) for (const side of [-1, 1]) strokeLit(B, poly(6, u => [px + side * (10 + u * 3) * s, py - u * 6 * s]), (x, y) => light(x, y) * 0.6, { wMin: 0.25, wMax: 0.8 });
  if (o.hair > 0) {
    const k = clamp(o.hair), ax = p.x + 30 * s, ay = p.y + 18 * s, ex = hx + 6 * s, ey = hy - ry * 0.85;
    strokeLit(B, poly(20, u => { const uu = u * k; return [lerp(ax, ex, uu) + Math.sin(uu * Math.PI) * 26 * s, lerp(ay, ey, uu) - Math.sin(uu * Math.PI) * 6 * s]; }), (x, y) => 0.35 + light(x, y), { wMin: 0.4, wMax: 1.3, taper: false });
    if (k > 0.9) for (let i = 0; i < 3; i++) strokeLit(B, poly(6, u => [ex - 6 * s + i * 5 * s + u * 3 * s, ey - 4 * s + u * 9 * s]), () => 0.6, { wMin: 0.3, wMax: 0.9, taper: false });
  }
  return { px, py, s, pk, rot: -0.3 * f };
}

function drawScreen(ctx, ph) {
  if (ph.pk < 0.05) return;
  ctx.save(); ctx.translate(ph.px, ph.py); ctx.rotate(ph.rot);
  ctx.strokeStyle = `rgba(${INK_COLD},${0.95 * clamp(ph.pk)})`; ctx.lineWidth = Math.max(1, 1.6 * ph.s); ctx.lineCap = 'round';
  ctx.shadowColor = `rgba(${INK_COLD},0.8)`; ctx.shadowBlur = 5 * ph.s;
  ctx.beginPath(); ctx.moveTo(-9 * ph.s, 0); ctx.lineTo(9 * ph.s, 0); ctx.stroke(); ctx.restore();
}

// ── 她 ─────────────────────────────────────────────────
// o.warm 头顶暖光；o.headUp 抬头；o.cover 手挡胸口；o.mark 'stain' | 'medallion'；o.amb 环境光
export function drawHer(B, ctx, her, o = {}) {
  const s = her.s * 1.05, x = her.x, top = her.y - 210 * s, warm = o.warm ?? 0.5, up = o.headUp || 0;
  const lx = x, ly = top - 120 * s, sig = 210 * s;
  const light = (a, b) => Math.max(o.amb ?? 0, warm * Math.exp(-((a - lx) ** 2 + (b - ly) ** 2) / (2 * sig * sig)) * 1.6);
  const rgb = o.cold ? INK_COLD : INK_WARM;
  const hx = x, hy = top + 28 * s - up * 6 * s, rx = 22 * s, ry = 26 * s;
  for (let j = 1; j < 10; j++) { const u = -1 + 2 * j / 10;
    strokeLit(B, poly(16, k => { const v = -1 + (1.25 + up * 0.5) * k; const w = Math.sqrt(Math.max(0, 1 - v * v)); return [hx + u * rx * w, hy + v * ry]; }), light, { wMin: 0.3, wMax: 1.1, rgb }); }
  strokeLit(B, poly(30, k => { const a = Math.PI * (1.0 - up * 0.3 + (1 + up * 0.6) * k); return [hx + Math.cos(a) * rx, hy + Math.sin(a) * ry]; }), (a, b) => light(a, b) * 1.2, { wMin: 0.4, wMax: 1.6, taper: false, rgb, ambient: 0.1 });
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) strokeLit(B, poly(14, u => [hx + side * (rx * (0.75 + k * 0.08) + u * 6 * s), hy - ry * 0.2 + u * ry * 1.5]), light, { wMin: 0.25, wMax: 0.9, rgb, ambient: 0.06 });
  const sy = hy + ry + 8 * s, bodyH = 190 * s, sh = 56 * s;
  const edge = (u, side) => x + side * (sh * (0.55 + 0.45 * Math.min(1, u * 3)) + u * 8 * s);
  for (let k = 0; k < 16; k++) { const yy = sy + 10 * s + k * Math.max(GAP, 8 * s); if (yy > sy + bodyH * 0.92) break;
    strokeLit(B, poly(8, u => [x - 15 * s + u * 30 * s, yy + Math.sin(u * 3) * 1.2 * s]), (a, b) => light(a, b) * 0.55, { wMin: 0.2, wMax: 0.6, rgb }); }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 8; k++) { const inset = k / 8;
      strokeLit(B, poly(26, u => [lerp(x + side * 17 * s, edge(u, side), inset) + Math.sin(u * 9 + k) * 0.8 * s, sy + u * bodyH]), light, { wMin: 0.3, wMax: 1.1, rgb }); }
    strokeLit(B, poly(30, u => [x + side * 17 * s + Math.sin(u * 5) * 1.5 * s, sy + u * bodyH]), (a, b) => light(a, b) * 1.3, { wMin: 0.5, wMax: 1.7, rgb, ambient: 0.12 });
    strokeLit(B, poly(30, u => [edge(u, side), sy + u * bodyH]), (a, b) => light(a, b) * 1.1, { wMin: 0.4, wMax: 1.5, rgb, ambient: 0.08 });
  }
  strokeLit(B, poly(20, u => [lerp(x + 34 * s, x - 44 * s, u), lerp(sy + 4 * s, sy + 150 * s, u)]), light, { wMin: 0.6, wMax: 1.6, rgb, taper: false, ambient: 0.1 });
  for (let k = 0; k < 5; k++) strokeLit(B, poly(10, u => [x - 70 * s + u * 46 * s, sy + 146 * s + k * 7 * s]), light, { wMin: 0.3, wMax: 1.0, rgb, ambient: 0.05 });
  if (o.cover > 0) { const k = clamp(o.cover);
    strokeLit(B, poly(22, u => { const uu = u * k; return [lerp(x + 52 * s, x + 4 * s, uu) + Math.sin(uu * Math.PI) * 18 * s, lerp(sy + 150 * s, sy + 64 * s, uu)]; }), (a, b) => 0.3 + light(a, b), { wMin: 0.6, wMax: 1.5, rgb, taper: false }); }
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = x + side * (8 + k * 6) * s;
    strokeLit(B, poly(14, u => [x0 + side * u * 2 * s, sy + bodyH + u * 170 * s]), light, { wMin: 0.25, wMax: 0.9, rgb, ambient: 0.05 }); }
  return { x: x + 14 * s, y: sy + 62 * s, s, headX: hx, headY: hy, feetY: sy + bodyH + 170 * s };
}

// 实验里那件 T 恤胸口的大头像：圆形徽章 + 横向排线刻出的头肩剪影（不画五官）
export function medallion(B, cx, cy, r, { reveal = 1, rgb = INK_COLD, gain = 1 } = {}) {
  strokeLit(B, poly(60, k => [cx + Math.cos(k * Math.PI * 2) * r, cy + Math.sin(k * Math.PI * 2) * r]), () => 0.8 * gain, { wMin: 0.6, wMax: 1.6, taper: false, rgb, reveal });
  strokeLit(B, poly(60, k => [cx + Math.cos(k * Math.PI * 2) * r * 0.9, cy + Math.sin(k * Math.PI * 2) * r * 0.9]), () => 0.4 * gain, { wMin: 0.3, wMax: 0.8, taper: false, rgb, reveal });
  const inside = (x, y) => { const hx = (x - cx) / (r * 0.36), hy = (y - (cy - r * 0.18)) / (r * 0.44); const head = hx * hx + hy * hy < 1;
    const sx = (x - cx) / (r * 0.72), sy2 = y - (cy + r * 0.36); const sho = sy2 > -r * 0.12 * (1 - sx * sx) * 2 && Math.abs(sx) < 1; return head || sho; };
  const n = Math.max(6, Math.floor(1.7 * r / Math.max(GAP, r * 0.07)));
  for (let j = 0; j < n; j++) { const yy = cy - r * 0.85 + j * 1.7 * r / n, pts = [];
    for (let i = 0; i <= 30; i++) pts.push(cx - r * 0.85 + i * 1.7 * r / 30, yy);
    strokeLit(B, pts, (x, y) => (inside(x, y) && Math.hypot(x - cx, y - cy) < r * 0.88 ? 0.75 : 0) * gain, { wMin: 0.4, wMax: 1.2, taper: false, rgb, reveal: clamp(reveal * 1.4 - j / n * 0.4) });
  }
}

function drawDesks(B, room, phoneOn) {
  const rows = new Map(); for (const p of room.people) { if (!rows.has(p.r)) rows.set(p.r, []); rows.get(p.r).push(p); }
  for (const ps of rows.values()) {
    const s = ps[0].s, y = ps[0].y + 70 * s;
    const lit = x => phoneOn * ps.reduce((m, p) => Math.max(m, p.pose.pk * Math.exp(-((x - (p.x + p.pose.ph[0] * p.s * p.flip)) ** 2) / (2 * (34 * p.s) ** 2))), 0);
    for (let k = 0; k < 3; k++) { const yy = y + k * Math.max(GAP, 4.5 * s);
      strokeLit(B, poly(160, u => [-room.W * 0.2 + room.W * 1.4 * u, yy]), x => lit(x) * (0.75 - k * 0.22), { wMin: 0.25, wMax: 0.95, taper: false, ambient: k === 0 ? 0.06 : 0 }); }
  }
}

// 头顶落下的一束光：一扇细线从上方散开，中间密、两边疏；地上一圈圈椭圆
export function rays(B, x, yTop, yFloor, spread, k) {
  if (k <= 0.01) return;
  const n = 46;
  for (let i = 0; i < n; i++) { const u = -1 + 2 * i / (n - 1), c = Math.exp(-u * u * 2.2);
    strokeLit(B, poly(24, v => [x + u * spread * 0.18 * (1 - v) + u * spread * v, lerp(yTop, yFloor, v)]), () => k * (0.15 + 0.5 * c), { wMin: 0.2, wMax: 0.9, rgb: INK_WARM, alpha: 0.75 }); }
  for (let j = 0; j < 7; j++) { const rr = spread * (0.25 + j * 0.12);
    strokeLit(B, poly(60, v => [x + Math.cos(v * Math.PI * 2) * rr, yFloor + Math.sin(v * Math.PI * 2) * rr * 0.16]), () => k * (0.55 - j * 0.07), { wMin: 0.25, wMax: 0.9, rgb: INK_WARM, taper: false }); }
}

// 整间屋子
export function drawRoom(ctx, room, o = {}) {
  const { W, H } = room, B = Batch();
  const zoom = o.zoom ?? 1, cx = o.cx ?? W / 2, cy = o.cy ?? H / 2;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  const phone = o.phone ?? 1, look = o.look ?? 0;
  drawDesks(B, room, phone); B.flush(ctx);
  const her = room.her, tx = her.x, ty = her.top + 100 * her.s;
  const warmR = o.warmRoom ? (x, y) => o.warmRoom * Math.exp(-((x - tx) ** 2 + (y - ty) ** 2) / (2 * (260 * her.s) ** 2)) : null;
  const screens = [], heads = [];
  const seat = p => { const sp = o.special?.[p.id] || {};
    screens.push(drawSeated(B, p, { phone: phone * (sp.phone ?? 1), look, tx, ty, warm: warmR, hair: sp.hair, blush: sp.blush, amb: o.amb }));
    const [hx, hy, hr] = headOf(p, look, tx); heads.push({ id: p.id, x: (hx - cx) * zoom + W / 2, y: (hy - cy) * zoom + H / 2, r: hr * zoom, row: p.r }); };
  room.people.filter(p => p.y <= her.y).forEach(seat); B.flush(ctx);
  if (o.cone) { rays(B, her.x, -60, her.y + 210 * her.s * 1.05 + 160 * her.s, 300 * her.s * (o.coneW ?? 1), o.cone); B.flush(ctx); }
  let h = null;
  if (o.herOn !== false) { h = drawHer(B, ctx, her, o.her || {}); B.flush(ctx); }
  room.people.filter(p => p.y > her.y).forEach(seat); B.flush(ctx);
  for (const ph of screens) drawScreen(ctx, ph);
  const mark = o.her?.mark ?? 'stain';
  if (h && mark === 'stain') { ctx.fillStyle = `rgba(${AMBER_RGB},0.92)`; ctx.beginPath(); ctx.ellipse(h.x, h.y, 5 * h.s, 4.4 * h.s, 0, 0, Math.PI * 2); ctx.fill(); }
  if (h && mark === 'medallion') { medallion(B, h.x - 14 * h.s, h.y - 6 * h.s, 22 * h.s, { rgb: INK_WARM }); B.flush(ctx); }
  ctx.restore();
  const toS = (x, y) => [(x - cx) * zoom + W / 2, (y - cy) * zoom + H / 2];
  return { heads, toS, her: h && { s: h.s * zoom, sx: toS(h.x, h.y)[0], sy: toS(h.x, h.y)[1], hx: toS(h.headX, h.headY)[0], hy: toS(h.headX, h.headY)[1] } };
}

// ── 微距：针织布、咖啡渍、开衫 ─────────────────────────────
const STAIN_R = a => 1 + (noise1(a * 4.2, 4) - 0.5) * 0.36 + (noise1(a * 13, 9) - 0.5) * 0.12 + (noise1(a * 40, 2) - 0.5) * 0.04;
export function drawMacro(ctx, W, H, o = {}) {
  const B = Batch(), push = o.push ?? 1, sx0 = W * 0.5, sy0 = H * 0.44, R = 150;
  ctx.save(); ctx.translate(sx0, sy0); ctx.scale(push, push); ctx.translate(-sx0, -sy0);
  const key = (x, y) => clamp(0.32 + 0.68 * Math.exp(-(((x - W * 0.3) / (W * 0.75)) ** 2 + ((y - H * 0.25) / (H * 0.55)) ** 2)));
  const inStain = (x, y) => { const dx = x - sx0, dy = (y - sy0) / 1.1, a = Math.atan2(dy, dx) / (Math.PI * 2) + 0.5; return Math.hypot(dx, dy) < R * STAIN_R(a); };
  const cov = o.cover || 0;
  const cardEdge = y => W * (0.62 - cov * 0.22) + (y / H) * W * 0.42 + Math.sin(y * 0.01) * 14;
  const inCard = (x, y) => x > cardEdge(y);
  // 平纹针织：一列列竖排的 V 字线圈，每个线圈两笔，各带一点弧度；布料随身体有轻微起伏
  const dx = 20, dy = 17;
  for (let x = -dx * 4; x < W + dx * 4; x += dx) for (let y = -dy * 4; y < H + dy * 4; y += dy) {
    const wob = Math.sin(y * 0.006 + x * 0.002) * 6, cx = x + wob, cy = y;
    if (inCard(cx, cy)) continue;
    const st = inStain(cx, cy), L = key(cx, cy) * (st ? 0.9 : 1) * (0.85 + 0.3 * hash(Math.round(x), Math.round(y)));
    const rgb = st ? AMBER_RGB : INK;
    for (const sd of [-1, 1]) {
      const x0 = cx + sd * dx * 0.42, y0 = cy - dy * 0.45, x1 = cx + sd * dx * 0.12, y1 = cy + dy * 0.05, x2 = cx, y2 = cy + dy * 0.45;
      const w = lerp(0.35, sd < 0 ? 1.5 : 1.1, L), a = L * (st ? 0.8 : 0.7) * (sd < 0 ? 1 : 0.7);
      B.seg(x0, y0, x1, y1, w, a, rgb); B.seg(x1, y1, x2, y2, w * 0.9, a, rgb);
    }
  }
  B.flush(ctx);
  const ringPts = sc => poly(160, k => { const r = R * STAIN_R(k) * sc; return [sx0 + Math.cos(k * Math.PI * 2 - Math.PI) * r, sy0 + Math.sin(k * Math.PI * 2 - Math.PI) * r * 1.1]; });
  for (let k = 0; k < 6; k++) strokeLit(B, ringPts(1 - k * 0.07), () => 0.95 - k * 0.12, { wMin: (2.2 - k * 0.25) * 0.5, wMax: 2.2 - k * 0.25, rgb: AMBER_RGB, taper: false });
  if (o.drop !== undefined && o.drop >= 0 && o.drop < 2.2) {
    const d = o.drop, ix = sx0 + 60, iy = sy0 - 40;
    for (let k = 0; k < 4; k++) { const tt = d - k * 0.12; if (tt < 0) continue; const r = 10 + tt * 90, a = clamp(1 - tt / 1.6) * 0.9;
      strokeLit(B, poly(50, v => [ix + Math.cos(v * Math.PI * 2) * r, iy + Math.sin(v * Math.PI * 2) * r * 0.9]), () => a, { wMin: 0.4, wMax: 1.4, rgb: AMBER_RGB, taper: false }); }
  }
  if (o.expand && o.expand > 1.02) {
    const e = o.expand;
    for (let k = 0; k < 7; k++) strokeLit(B, ringPts(1 + (e - 1) * (k + 1) / 7), () => 0.55 - k * 0.05, { wMin: 0.3, wMax: 1.1, rgb: INK_WARM, taper: false });
  }
  B.flush(ctx);
  ctx.save(); ctx.beginPath(); ctx.moveTo(cardEdge(-300), -300); for (let y = -300; y <= H + 300; y += 20) ctx.lineTo(cardEdge(y), y); ctx.lineTo(W * 3, H + 300); ctx.lineTo(W * 3, -300); ctx.closePath();
  ctx.fillStyle = '#111113'; ctx.fill(); ctx.clip();
  for (let d = -H - 300; d < W + H + 300; d += 15) { B.seg(d, -300, d + H + 600, H + 300, 0.6, 0.13, INK); }
  for (let i = 0; i < 900; i++) { const x = W * 0.3 + hash(i, 61) * W, y = hash(i, 62) * H, a = hash(i, 63) * 6.28, l = 3 + hash(i, 64) * 9; B.seg(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.5, 0.16, INK); }
  B.flush(ctx); ctx.restore();
  for (let i = 0; i < 620; i++) { const y = -300 + (i / 620) * (H + 600), x = cardEdge(y), a = hash(i, 42) * Math.PI * 2, l = 5 + hash(i, 43) * 16, L = key(x, y);
    B.seg(x, y, x - Math.abs(Math.cos(a)) * l, y + Math.sin(a) * l, 0.6, 0.25 + 0.4 * L, INK); }
  B.flush(ctx);
  ctx.restore();
  return { sx: sx0, sy: sy0, r: R * push };
}

// T 恤图版
export function drawShirt(ctx, cx, cy, sc, reveal = 1, medalGain = 1) {
  const B = Batch();
  const P = [[-0.42, -0.5], [-0.15, -0.56], [0, -0.48], [0.15, -0.56], [0.42, -0.5], [0.72, -0.2], [0.52, -0.02], [0.4, -0.16], [0.4, 0.6], [-0.4, 0.6], [-0.4, -0.16], [-0.52, -0.02], [-0.72, -0.2], [-0.42, -0.5]];
  const pts = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 12; k++) { const u = k / 12; pts.push(cx + lerp(P[i][0], P[i + 1][0], u) * sc, cy + lerp(P[i][1], P[i + 1][1], u) * sc); }
  pts.push(cx + P[0][0] * sc, cy + P[0][1] * sc);
  const key = (x, y) => clamp(0.35 + 0.65 * Math.exp(-(((x - (cx - sc * 0.3)) / sc) ** 2 + ((y - (cy - sc * 0.4)) / sc) ** 2)));
  strokeLit(B, pts, key, { wMin: 0.6, wMax: 1.8, taper: false, rgb: INK, reveal });
  strokeLit(B, poly(30, k => [cx + Math.cos(Math.PI * k) * 0.15 * sc, cy - 0.53 * sc + Math.sin(Math.PI * k) * 0.08 * sc]), key, { wMin: 0.5, wMax: 1.4, rgb: INK, reveal });
  for (let j = 0; j < 40; j++) { const x0 = cx + (-0.38 + j * 0.76 / 40) * sc;
    strokeLit(B, poly(30, v => [x0 + Math.sin(v * 5 + j * 0.7) * 0.012 * sc, cy + (-0.42 + v * 1.0) * sc]), key, { wMin: 0.25, wMax: 0.9, rgb: INK, reveal: clamp(reveal * 1.3 - j / 40 * 0.3), gain: 0.65 }); }
  // 袖子上横向的褶
  for (const side of [-1, 1]) for (let j = 0; j < 8; j++) strokeLit(B, poly(10, v => [cx + side * (0.44 + v * 0.2) * sc, cy + (-0.42 + j * 0.035 + v * 0.22) * sc]), key, { wMin: 0.25, wMax: 0.8, rgb: INK, reveal, gain: 0.55 });
  B.flush(ctx);
  ctx.save(); ctx.fillStyle = '#111113'; ctx.beginPath(); ctx.arc(cx, cy - 0.12 * sc, 0.2 * sc, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  medallion(B, cx, cy - 0.12 * sc, 0.19 * sc, { reveal: clamp(reveal * 1.5 - 0.5), rgb: INK_WARM, gain: medalGain });
  B.flush(ctx);
  return { mx: cx, my: cy - 0.12 * sc, mr: 0.19 * sc };
}

// 斜向排线填满的柱子
export function hatchBar(ctx, x, yBase, w, h, k, rgb = INK) {
  const B = Batch(), hh = h * clamp(k);
  if (hh < 1) return;
  strokeLit(B, [x, yBase, x, yBase - hh, x + w, yBase - hh, x + w, yBase], () => 0.85, { wMin: 0.8, wMax: 1.6, taper: false, rgb });
  for (let d = 0; d < hh + w; d += 7) { const x1 = x + Math.max(0, d - hh), y1 = yBase - Math.min(d, hh), x2 = x + Math.min(w, d), y2 = yBase - Math.max(0, d - w);
    B.seg(x1, y1, x2, y2, 0.8, 0.55, rgb); }
  B.flush(ctx);
}
