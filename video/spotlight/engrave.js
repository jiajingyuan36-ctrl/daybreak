// 白线版画（刮画）画法：黑底上的象牙白刻线，明暗只靠线的疏密和粗细。
// 规则：没有渐变、没有发光（唯一例外是手机屏幕那一条边）；光照不到的地方不画线；
// 线宽三级（主轮廓收尖 / 排线 / 发丝细节）；同一宽度、同一透明度的线段合并成一次描边，保证速度。
import { hash, clamp, lerp } from './motion.js';

const INK_COLD = '228,234,240';   // 被手机照到的线：比象牙白略冷
const INK_WARM = '240,228,206';   // 她身上的线：暖一点
const AMBER = '#E8B04A';

// ── 线段收集器：按宽度和透明度分桶，最后一起画 ─────────────────
function Batch() {
  const buckets = new Map();
  return {
    seg(x1, y1, x2, y2, w, a, rgb) {
      if (a < 0.03 || w < 0.15) return;
      const wi = Math.round(w * 8), ai = Math.round(a * 10);
      const key = rgb + '|' + wi + '|' + ai;
      let b = buckets.get(key); if (!b) buckets.set(key, b = { w: wi / 8, a: ai / 10, rgb, pts: [] });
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

// 一条折线按亮度描出来：亮的地方粗、实；暗的地方细、淡，直到消失。两端收尖。
// 测试用：?lw=2 把所有线宽乘 2（排查海螺在 768P 下丢线的问题）
const LW = +(typeof location !== 'undefined' && new URLSearchParams(location.search).get('lw')) || 1;
function strokeLit(B, pts, light, { wMin = 0.35, wMax = 1.5, rgb = INK_COLD, taper = true, ambient = 0 } = {}) {
  const n = pts.length / 2;
  for (let i = 0; i < n - 1; i++) {
    const x1 = pts[i * 2], y1 = pts[i * 2 + 1], x2 = pts[i * 2 + 2], y2 = pts[i * 2 + 3];
    let L = Math.max(ambient, light((x1 + x2) / 2, (y1 + y2) / 2));
    if (taper) { const u = (i + 0.5) / (n - 1); L *= Math.min(1, Math.sin(Math.PI * u) * 1.6); }
    if (L < 0.05) continue;
    B.seg(x1, y1, x2, y2, lerp(wMin, wMax, clamp(L)) * LW, clamp(L * 1.8), rgb);
  }
}

// ── 姿势库：8 种坐姿（单位以 s 缩放；原点在颈根）──────────────────
// hd: 头相对颈根的偏移；tilt: 头的倾斜；bow: 低头程度；sh: 肩宽；lean: 身体左右歪；
// ph: 手机位置（相对颈根）；pk: 手机亮度
const POSES = [
  { name: '低头看手机', hd: [0, -30], tilt: 0.05, bow: 0.8, sh: 1.0, lean: 0, ph: [2, 30], pk: 1.0 },
  { name: '手机举近脸', hd: [-4, -32], tilt: -0.12, bow: 0.4, sh: 0.95, lean: -4, ph: [-2, 6], pk: 1.15 },
  { name: '趴在桌上', hd: [14, -6], tilt: 0.9, bow: 1.0, sh: 1.1, lean: 10, ph: [36, 22], pk: 0.85 },
  { name: '往后靠', hd: [0, -36], tilt: -0.05, bow: 0.1, sh: 1.05, lean: 0, ph: [8, 42], pk: 0.75 },
  { name: '侧身', hd: [-10, -30], tilt: -0.25, bow: 0.5, sh: 0.75, lean: -8, ph: [-18, 28], pk: 0.95 },
  { name: '歪头', hd: [8, -29], tilt: 0.35, bow: 0.6, sh: 0.95, lean: 6, ph: [10, 30], pk: 0.9 },
  { name: '缩着肩', hd: [0, -24], tilt: 0.0, bow: 0.9, sh: 0.85, lean: 0, ph: [0, 22], pk: 1.05 },
  { name: '看邻座的屏幕', hd: [12, -31], tilt: 0.2, bow: 0.5, sh: 1.0, lean: 8, ph: [34, 34], pk: 0.6 },
];

export function buildRoom(W, H) {
  const ROWS = 8, top = H * 0.17, bot = H * 0.70;
  const people = [];
  for (let r = 0; r < ROWS; r++) {
    const k = r / (ROWS - 1), y = top + Math.pow(k, 1.35) * (bot - top), s = 0.36 + 0.9 * k;
    const gap = 205 * s, n = Math.ceil(W * 1.35 / gap);
    for (let i = 0; i < n; i++) {
      const x = W / 2 + (i - (n - 1) / 2) * gap + (hash(r * 37 + i, 3) - 0.5) * gap * 0.35;
      if (Math.abs(x - W / 2) < 120 * s) continue;            // 过道
      if (hash(r * 53 + i, 8) < 0.2) continue;                // 空座
      const pose = POSES[Math.floor(hash(r * 71 + i, 4) * POSES.length)];
      people.push({ r, x, y: y + (hash(i, r * 3) - 0.5) * 10 * s, s: s * (0.92 + hash(i, r + 5) * 0.16), pose, seed: r * 100 + i, flip: hash(i, r + 11) < 0.5 ? -1 : 1 });
    }
  }
  const herRow = 4.6, hk = herRow / (ROWS - 1);
  const her = { x: W / 2, y: top + Math.pow(hk, 1.35) * (bot - top), s: 0.36 + 0.9 * hk };
  return { people, her, deskY: p => p.y + 78 * p.s };
}

// ── 一个坐着的人 ───────────────────────────────────────────
function drawSeated(B, p) {
  const s = p.s, P = p.pose, f = p.flip;
  const X = (dx) => p.x + dx * s * f, Y = (dy) => p.y + dy * s;
  const hx = X(P.hd[0]), hy = Y(P.hd[1] + P.bow * 6), rx = 21 * s, ry = 25 * s, rot = P.tilt * f;
  const px = X(P.ph[0]), py = Y(P.ph[1]), sig = 30 * s * P.pk;
  const light = (x, y) => { const dx = x - px, dy = y - py; const up = dy < 0 ? 1 : Math.exp(-dy / (7 * s)); const d2 = dx * dx * 1.4 + (dy < 0 ? dy * dy * 0.55 : dy * dy); return P.pk * up * Math.exp(-d2 / (2 * sig * sig)); };
  const gapMin = 4.2; // 线距下限（像素），防止压缩后糊成一片、出摩尔纹

  // 头：顺着脸的弧度竖着排线（经线）。屏幕在下面，所以只有下巴、鼻尖这一圈被照亮，头顶是头发，留黑
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const tr = (x, y) => [hx + x * cr - y * sr, hy + x * sr + y * cr];
  const faceLit = (x, y) => { // 头内的局部坐标：越靠下巴越亮
    const lx = (x - hx) * cr + (y - hy) * sr, ly = -(x - hx) * sr + (y - hy) * cr;
    const v = ly / ry; return light(x, y) * clamp((v + 0.15) / 0.9) * (1 - 0.35 * Math.abs(lx / rx));
  };
  const hg = Math.max(gapMin, 4.2 * s), nLon = Math.floor(2 * rx / hg);
  for (let j = 1; j < nLon; j++) {
    const u = -1 + 2 * j / nLon, pts = [];
    for (let i = 0; i <= 16; i++) { const v = -0.2 + 1.2 * i / 16; const w = Math.sqrt(Math.max(0, 1 - v * v)); pts.push(...tr(u * rx * w, v * ry)); }
    strokeLit(B, pts, faceLit, { wMin: 0.3, wMax: 1.2 });
  }
  // 下巴的轮廓：只有下半圈，被照得最亮
  { const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.05 + 0.9 * i / 24); pts.push(...tr(Math.cos(a) * rx, Math.sin(a) * ry)); }
    strokeLit(B, pts, (x, y) => faceLit(x, y) * 1.4, { wMin: 0.35, wMax: 1.7 }); }
  // 头发：头顶几道顺着头发的长线，几乎不亮，只勾出头的形状
  for (let k = 0; k < 5; k++) { const pts = []; const a0 = Math.PI * (1.1 + k * 0.2);
    for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * 0.5; pts.push(...tr(Math.cos(a) * rx * 1.02, Math.sin(a) * ry * 1.02)); }
    strokeLit(B, pts, (x, y) => 0.06 + light(x, y) * 0.25, { wMin: 0.25, wMax: 0.6 }); }

  // 身子：顺着肩线往下一道道排
  const sh = 58 * s * P.sh, lean = P.lean * s * f, bg = Math.max(gapMin, 5.2 * s), nb = Math.floor(70 * s / bg);
  for (let j = 0; j < nb; j++) {
    const pts = [], yo = 10 * s + j * bg, wid = sh * (0.55 + 0.45 * Math.min(1, (j * bg) / (24 * s)));
    for (let i = 0; i <= 22; i++) { const u = -1 + 2 * i / 22; pts.push(p.x + lean * (j / nb) + u * wid, p.y + yo + 26 * s * Math.pow(Math.abs(u), 1.7)); }
    strokeLit(B, pts, light, { wMin: 0.3, wMax: 1.25 });
  }
  // 肩线（主轮廓）
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = -1 + 2 * i / 30; pts.push(p.x + u * sh, p.y + 4 * s + 30 * s * Math.pow(Math.abs(u), 1.6)); }
    strokeLit(B, pts, (x, y) => light(x, y) * 1.3 + 0.05 * Math.exp(-((x - p.x) ** 2) / (2 * (40 * s) ** 2)), { wMin: 0.3, wMax: 1.6 }); }

  // 手：捏着手机的两小段弧
  // 手：两根手指的小弧，只在屏幕正上方被照到一点
  for (const side of [-1, 1]) { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(px + side * (10 + u * 3) * s, py - u * 6 * s); } strokeLit(B, pts, (x, y) => light(x, y) * 0.6, { wMin: 0.25, wMax: 0.8 }); }

  return { px, py, s, pk: P.pk, rot: -0.3 * f };
}

// 手机屏幕：全片唯一允许发一点光的东西
function drawScreen(ctx, ph) {
  ctx.save(); ctx.translate(ph.px, ph.py); ctx.rotate(ph.rot);
  ctx.strokeStyle = `rgba(${INK_COLD},${0.95})`; ctx.lineWidth = Math.max(1, 1.6 * ph.s); ctx.lineCap = 'round';
  ctx.shadowColor = `rgba(${INK_COLD},0.8)`; ctx.shadowBlur = 5 * ph.s;
  ctx.beginPath(); ctx.moveTo(-9 * ph.s, 0); ctx.lineTo(9 * ph.s, 0); ctx.stroke(); ctx.restore();
}

// ── 她：站在过道里，头顶落下一点暖光 ──────────────────────────
function drawHer(B, ctx, her, warm = 0.5) {
  const s = her.s * 1.05, x = her.x, top = her.y - 210 * s;
  const lx = x, ly = top - 120 * s, sig = 210 * s;
  const light = (a, b) => warm * Math.exp(-((a - lx) ** 2 + (b - ly) ** 2) / (2 * sig * sig)) * 1.6;
  const hx = x, hy = top + 28 * s, rx = 22 * s, ry = 26 * s;
  // 头：经线，头顶的暖光只照到头顶和额头一圈
  for (let j = 1; j < 10; j++) { const u = -1 + 2 * j / 10, pts = [];
    for (let i = 0; i <= 16; i++) { const v = -1 + 1.25 * i / 16; const w = Math.sqrt(Math.max(0, 1 - v * v)); pts.push(hx + u * rx * w, hy + v * ry); }
    strokeLit(B, pts, light, { wMin: 0.3, wMax: 1.1, rgb: INK_WARM }); }
  { const pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (1.0 + i / 30); pts.push(hx + Math.cos(a) * rx, hy + Math.sin(a) * ry); }
    strokeLit(B, pts, (a, b) => light(a, b) * 1.2, { wMin: 0.4, wMax: 1.6, rgb: INK_WARM, ambient: 0.1 }); }
  // 身子：开衫的两片衣襟 + 中间的 T 恤，竖向排线顺着衣服往下
  const sy = hy + ry + 8 * s, bodyH = 190 * s, sh = 56 * s;
  const edge = (u, side) => x + side * (sh * (0.55 + 0.45 * Math.min(1, u * 3)) + u * 8 * s);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) { const pts = []; const inset = k / 7;
      for (let i = 0; i <= 26; i++) { const u = i / 26; const xo = lerp(x + side * 16 * s, edge(u, side), inset); pts.push(xo, sy + u * bodyH); }
      strokeLit(B, pts, light, { wMin: 0.3, wMax: 1.1, rgb: INK_WARM }); }
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(edge(u, side), sy + u * bodyH); }
    strokeLit(B, pts, (a, b) => light(a, b) * 1.2, { wMin: 0.4, wMax: 1.6, rgb: INK_WARM, ambient: 0.1 });
  }
  // 斜挎包的背带：一条从右肩斜到左胯的线
  { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(lerp(x + 34 * s, x - 44 * s, u), lerp(sy + 4 * s, sy + 150 * s, u)); }
    strokeLit(B, pts, light, { wMin: 0.5, wMax: 1.4, rgb: INK_WARM, taper: false, ambient: 0.08 }); }
  // 腿：两组竖线
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const pts = []; const x0 = x + side * (8 + k * 6) * s;
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(x0 + side * u * 2 * s, sy + bodyH + u * 170 * s); }
    strokeLit(B, pts, light, { wMin: 0.25, wMax: 0.9, rgb: INK_WARM, ambient: 0.05 }); }
  return { stainX: x + 14 * s, stainY: sy + 62 * s, s };
}

function drawDesks(B, room, W) {
  // 每排一条桌沿：远看是一道发丝线，被屏幕照到的那一段亮起来，下面再刻两三道短线当桌面反光
  const rows = new Map(); for (const p of room.people) { const k = p.r; if (!rows.has(k)) rows.set(k, []); rows.get(k).push(p); }
  for (const ps of rows.values()) {
    const s = ps[0].s, y = ps[0].y + 70 * s;
    const lit = (x) => ps.reduce((m, p) => Math.max(m, p.pose.pk * Math.exp(-((x - (p.x + p.pose.ph[0] * p.s * p.flip)) ** 2) / (2 * (34 * p.s) ** 2))), 0);
    for (let k = 0; k < 3; k++) { const pts = [], yy = y + k * Math.max(4.2, 4.5 * s);
      for (let i = 0; i <= 160; i++) pts.push(-W * 0.2 + W * 1.4 * i / 160, yy);
      strokeLit(B, pts, (x) => lit(x) * (0.75 - k * 0.22), { wMin: 0.25, wMax: 0.95, taper: false, ambient: k === 0 ? 0.06 : 0 }); }
  }
}

export function drawRoom(ctx, W, H, room, { zoom = 1, cx = W / 2, cy = H / 2, herWarm = 0.5 } = {}) {
  const B = Batch();
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  drawDesks(B, room, W); B.flush(ctx);
  const screens = [];
  const behind = room.people.filter(p => p.y <= room.her.y), front = room.people.filter(p => p.y > room.her.y);
  for (const p of behind) screens.push(drawSeated(B, p));
  B.flush(ctx);
  const h = drawHer(B, ctx, room.her, herWarm);
  B.flush(ctx);
  for (const p of front) screens.push(drawSeated(B, p));
  B.flush(ctx);
  for (const ph of screens) drawScreen(ctx, ph);
  // 她胸口的那块渍：全片唯一的琥珀色
  ctx.fillStyle = AMBER; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(h.stainX, h.stainY, 5 * h.s, 4.4 * h.s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
