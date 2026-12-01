// ═══════════════ 10.6 秒以后的正片 ═══════════════
const S1 = 10.6, S2 = LN(4) - 0.25, S3 = LN(5) - 0.3, S4 = LN(7) - 0.3, S5 = LN(8) - 0.35, S6 = LN(11) - 0.3, S7 = LN(12) - 0.3, S8 = LN(13) - 0.3, S9 = LN(15) - 0.3, END = NARJ.DUR;
const PINK = C.yel;
// —— 字幕（正片）：{词} 高亮
const CAPS2 = CJ.CAPS.filter(c => c.t0 > 10.5);
function caption2(t, y, onBar) { for (const c of CAPS2) { if (t < c.t0 || t > c.t1) continue; const al = clamp((t - c.t0) / 0.08) * clamp((c.t1 - t) / 0.08);
    const parts = c.text.split(/(\{[^}]*\})/).filter(Boolean).map(p => p[0] === '{' ? [p.slice(1, -1), PINK] : [p, C.white]);
    X.save(); X.globalAlpha = al; X.font = '700 50px Sans'; X.textAlign = 'left'; const w = parts.reduce((a, [s]) => a + X.measureText(s).width, 0);
    if (!onBar) { X.fillStyle = 'rgba(6,7,13,.6)'; X.beginPath(); X.roundRect(540 - w / 2 - 28, y - 52, w + 56, 76, 8); X.fill(); }
    let x = 540 - w / 2; for (const [s, col] of parts) { X.fillStyle = col; X.fillText(s, x, y); x += X.measureText(s).width; } X.restore(); } }
function source(s, a, y = 1880) { T(s, 540, y, '24px Mono', '#7d8aa0', 'center', a, 1); }
// —— 像素画布 → 屏幕（最近邻放大，带镜头）
function blit(c, sx, sy, sw, sh, cam = {}) { const z = cam.z || 1, fx = cam.fx ?? 540, fy = cam.fy ?? 960; X.save(); X.imageSmoothingEnabled = false; X.translate(fx + (cam.dx || 0), fy + (cam.dy || 0)); X.scale(z, z); X.translate(-fx, -fy); if (cam.filter) X.filter = cam.filter; X.drawImage(c, sx, sy, sw, sh, 0, 0, W, H); X.restore(); X.filter = 'none'; }
function scan(a) { if (a <= 0) return; X.fillStyle = `rgba(0,0,0,${0.16 * a})`; for (let yy = 3; yy < H; yy += 4) X.fillRect(0, yy, W, 1); }
function shake(t, list) { let dx = 0, dy = 0; const f = step(t, 30); for (const [t0, d, a] of list) { const k = seg(t, t0, t0 + d); if (k > 0 && k < 1) { dx += (hash(f, 1) - 0.5) * a * (1 - k); dy += (hash(f, 2) - 0.5) * a * (1 - k); } } return [dx, dy]; }
function bars(h) { X.fillStyle = '#000'; X.fillRect(0, 0, W, h); X.fillRect(0, H - h, W, h); }
// 像素对话框：在任意像素画布上
function pbox(ctx, x, y, w, h, fill = C.navy) { ctx.fillStyle = C.white; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function ptx(ctx, s, x, y, size, col, al = 'center', out = C.ink) { ctx.font = `${size}px Pix`; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = out; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) ctx.fillText(s, x + dx, y + dy); ctx.fillStyle = col; ctx.fillText(s, x, y); }
// 全屏上的“像素字”：用 Pix 字体放大 4 倍画，边缘保持像素感
function bigPix(s, x, y, size, col, al = 'center', a = 1) { if (a <= 0) return; const [c, cx] = mk(Math.ceil(size * s.length * 1.1 + 8), size + 8); ptx(cx, s, al === 'center' ? c.width / 2 : al === 'left' ? 4 : c.width - 4, size, size, col, al); X.save(); X.globalAlpha *= a; X.imageSmoothingEnabled = false; const ox = al === 'center' ? x - c.width * 2 : al === 'left' ? x - 16 : x - c.width * 4 + 16; X.drawImage(c, ox, y - size * 4, c.width * 4, c.height * 4); X.restore(); }

// ═══ 场景 1：两百多年前的晚宴（像素 + 电影光）═══
const PW = 270, PH = 960, [WD, wd] = mk(PW, PH); wd.imageSmoothingEnabled = false;
const SALON = (() => { const [c, x] = mk(PW, PH);
  // 墙纸 + 菱形暗纹
  x.fillStyle = '#2a1712'; x.fillRect(0, 0, PW, 480); for (let yy = 40; yy < 250; yy += 14) for (let xx = (yy / 14 % 2) * 7; xx < PW; xx += 14) { x.fillStyle = '#3a2016'; x.fillRect(xx, yy, 3, 3); x.fillRect(xx + 1, yy - 2, 1, 7); x.fillRect(xx - 2, yy + 1, 7, 1); }
  x.fillStyle = '#1c0f0b'; x.fillRect(0, 250, PW, 70); for (let xx = 8; xx < PW; xx += 44) { x.fillStyle = '#2a1712'; x.fillRect(xx, 258, 36, 54); x.fillStyle = '#140a07'; x.fillRect(xx + 2, 260, 32, 50); }
  // 金框镜子
  for (const mx of [24, 206]) { x.fillStyle = '#b8903c'; x.fillRect(mx, 90, 40, 120); x.fillStyle = '#3d2a1e'; x.fillRect(mx + 3, 93, 34, 114); x.fillStyle = 'rgba(255,200,120,.12)'; x.fillRect(mx + 6, 96, 8, 108); }
  // 地板
  x.fillStyle = '#3a2416'; x.fillRect(0, 318, PW, 162); for (let yy = 320; yy < 480; yy += 6) for (let xx = (yy % 12) * 2; xx < PW; xx += 24) { x.fillStyle = '#2e1c11'; x.fillRect(xx, yy, 1, 6); } for (let yy = 320; yy < 480; yy += 6) { x.fillStyle = '#2a190f'; x.fillRect(0, yy, PW, 1); }
  // 楼梯间（下半屏）：深色石墙 + 往右下走的台阶 + 壁灯
  x.fillStyle = '#120c0a'; x.fillRect(0, 480, PW, 480); for (let yy = 486; yy < 960; yy += 12) for (let xx = (yy / 12 % 2) * 12; xx < PW; xx += 24) { x.fillStyle = '#1a1210'; x.fillRect(xx + 1, yy + 1, 22, 10); }
  for (let i = 0; i < 13; i++) { const sx = 10 + i * 15, sy = 540 + i * 26; x.fillStyle = '#4a2e1c'; x.fillRect(sx, sy, PW, 4); x.fillStyle = '#2a1a10'; x.fillRect(sx, sy + 4, PW, 22); x.fillStyle = 'rgba(255,190,120,.10)'; x.fillRect(sx, sy, PW, 1); }
  x.fillStyle = '#3a2416'; x.fillRect(0, 878, PW, 82);
  // 栏杆
  for (let i = 0; i < 13; i++) { const sx = 18 + i * 15, sy = 540 + i * 26; x.fillStyle = '#5a3a22'; x.fillRect(sx, sy - 36, 2, 36); } x.fillStyle = '#6a4428'; for (let i = 0; i < 200; i++) { const u = i / 200; x.fillRect(18 + u * 195 | 0, 504 + u * 338 | 0, 2, 2); }
  // 底层的门：外面是夜
  x.fillStyle = '#0b1530'; x.fillRect(224, 800, 36, 78); x.fillStyle = '#b8903c'; x.fillRect(222, 798, 40, 2); x.fillRect(222, 798, 2, 80); x.fillRect(260, 798, 2, 80); for (let i = 0; i < 6; i++) { x.fillStyle = '#5ad8ff'; x.fillRect(228 + hash(i, 61) * 28 | 0, 806 + hash(i, 62) * 30 | 0, 1, 1); }
  return c; })();
function candle(ctx, x, y, t, k) { ctx.fillStyle = '#efe6cf'; ctx.fillRect(x, y, 2, 7); const fl = hash(step(t, 12), k) < 0.5; ctx.fillStyle = C.amber; ctx.fillRect(x, y - 3 - fl, 2, 3 + fl); ctx.fillStyle = '#fff3c4'; ctx.fillRect(x, y - 2, 1, 1); }
function sceneDiderot(t) {
  const x = wd; x.drawImage(SALON, 0, 0);
  // 吊灯
  x.fillStyle = '#b8903c'; x.fillRect(134, 0, 2, 34); x.fillRect(104, 34, 62, 3); x.fillRect(112, 37, 46, 2); for (let i = 0; i < 6; i++) candle(x, 106 + i * 11, 27, t, i);
  const hitT = ck(3, 2) - 0.05, walkT = ck(3, 3) - 0.1, downT = ck(3, 4);
  // 人物：狄德罗（左，假发，棕外套），宾客（右，酒红外套）
  const DI = { shirt: '#7a4a2a', shirtD: '#5a3420', pants: '#2a1e18', shoe: '#120c08' }, GU = { shirt: '#8a1f2c', shirtD: '#62141f', pants: '#2a1e18', shoe: '#120c08' };
  const f12 = step(t, 12), bob = f12 % 6 < 3 ? 0 : 1;
  let dPose = t < hitT ? 'idle' : 'hit', dX = 62, dLean = 0, dY = 318;
  if (t >= hitT) { const k = seg(t, hitT, hitT + 0.16); dX = 62 - 10 * eo(k); dLean = -1.2 * eo(k) * (1 - seg(t, hitT + 0.4, hitT + 1.2)); }
  // 走下楼
  let onStairs = false, sx = 0, sy = 0;
  if (t >= walkT) { const kW = seg(t, walkT, walkT + 0.5); dX = 52 - 70 * kW; dPose = 'idle'; dLean = 0; if (t >= walkT + 0.5) { onStairs = true; const u = seg(t, walkT + 0.6, downT + 0.05); const st = Math.min(12, Math.floor(u * 12.999)); sx = 26 + st * 15 + 6; sy = 540 + st * 26 + (u >= 1 ? 0 : 0); } }
  if (!onStairs) fighter(dX, 1, DI, dPose, t, { ctx: x, floor: dY, wig: true, hair: '#e9e4d8', skin: '#efc29a', bob: dPose === 'idle' ? bob : 0, lean: dLean, u: 6 });
  else fighter(sx, 1, DI, 'idle', t, { ctx: x, floor: sy, wig: true, hair: '#e9e4d8', skin: '#efc29a', bob: step(t, 6) % 2, u: 6 });
  const gPose = t >= hitT - 0.35 && t < hitT + 0.2 ? 'shout' : 'idle';
  fighter(206, -1, GU, gPose, t, { ctx: x, floor: 318, wig: true, hair: '#b9b3a8', skin: '#efc29a', bob: (bob + 1) % 2, u: 6 });
  // 桌子（在人物前面）
  x.fillStyle = '#e8e2d2'; x.fillRect(92, 286, 86, 8); x.fillStyle = '#cfc7b4'; x.fillRect(92, 294, 86, 18); x.fillStyle = '#b9b09b'; for (let i = 0; i < 6; i++) x.fillRect(96 + i * 14, 294, 1, 18); x.fillStyle = '#2a1a10'; x.fillRect(98, 312, 4, 6); x.fillRect(168, 312, 4, 6);
  for (let i = 0; i < 3; i++) candle(x, 118 + i * 16, 277, t, 10 + i); x.fillStyle = '#d9d2c2'; x.fillRect(104, 284, 8, 2); x.fillRect(158, 284, 8, 2); x.fillStyle = '#7a1028'; x.fillRect(148, 280, 2, 4); x.fillRect(122, 280, 2, 4);
  // HUD：血条
  const dHP = t < hitT ? 1 : t < downT + 0.1 ? lerp(1, 0.05, eo(seg(t, hitT, hitT + 0.15))) : lerp(0.05, 1, eo(seg(t, downT + 0.1, downT + 0.6)));
  // 宾客那一句（不编原话，只画“一句话”）
  if (t >= hitT - 0.55 && t < hitT + 0.5) { const n = Math.min(5, Math.floor((t - hitT + 0.55) / 0.08) + 1); pbox(x, 158, 214, 98, 22); ptx(x, '（一句话）'.slice(0, n), 207, 231, 16, C.yel); }
  if (t >= hitT && t < walkT) { pbox(x, 30, 214, 50, 22); ptx(x, '……', 55, 231, 16, C.white); }
  // 星形冲击
  { const k = seg(t, hitT, hitT + 0.3); if (k > 0 && k < 1) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3, r = 5 + 22 * eo(k); x.fillStyle = i % 2 ? C.yel : C.white; x.fillRect(84 + Math.cos(a) * r | 0, 252 + Math.sin(a) * r | 0, 3, 3); } }
  // 楼梯底下：脑子回来了
  if (t >= downT) { const k = back(seg(t, downT, downT + 0.2)); const bx = sx + 2, by = sy - 112; x.save(); x.translate(bx, by); x.scale(k, k); ptx(x, '！', 0, 0, 32, C.yel); x.restore(); const kk = seg(t, downT, downT + 0.5); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, r = 10 + 26 * eo(kk); if (kk < 1) { x.fillStyle = C.yel; x.fillRect(bx + Math.cos(a) * r | 0, by - 10 + Math.sin(a) * r | 0, 2, 2); } } }
  // 镜头：先在餐厅，之后往下摇到楼梯
  const pan = eio(seg(t, walkT + 0.25, walkT + 1.35)), camY = 480 * pan;
  blit(WD, 0, camY, PW, 480, { z: 1 + 0.03 * seg(t, S1, S2), ...(() => { const [dx, dy] = shake(t, [[hitT, 0.3, 26]]); return { dx, dy }; })() });
  // HUD 画在屏幕上（不随镜头）
  const [hc, hx] = mk(LW, 60); hx.imageSmoothingEnabled = false; const hb = (x0, val, flip, name) => { const w = 112; hx.fillStyle = C.white; hx.fillRect(x0 - 1, 13, w + 2, 10); hx.fillStyle = C.ink; hx.fillRect(x0, 14, w, 8); hx.fillStyle = C.redD; hx.fillRect(x0 + 1, 15, w - 2, 6); const vw = (w - 2) * val | 0; hx.fillStyle = C.yel; hx.fillRect(flip ? x0 + w - 1 - vw : x0 + 1, 15, vw, 6); ptx(hx, name, flip ? x0 + w : x0, 40, 16, C.white, flip ? 'right' : 'left'); };
  hb(10, dHP, false, '狄德罗'); hb(148, 1, true, '宾客'); X.save(); X.imageSmoothingEnabled = false; X.drawImage(hc, 0, 236, W, 240); X.restore();
  // 暖光调色：烛光
  X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,170,80,.35)'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(540, 420 - camY * 4 * 0.5, 30, 540, 420, 900); g.addColorStop(0, `rgba(255,170,90,${0.18 * (1 - pan)})`); g.addColorStop(1, 'rgba(255,170,90,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
  scan(1);
  if (t >= hitT && t < hitT + 0.05) { X.fillStyle = 'rgba(255,255,255,.6)'; X.fillRect(0, 0, W, H); }
}

// ═══ 场景 2：不怪你嘴笨 → 钻进脑子 ═══
function sceneMouth(t) {
  px.drawImage(BG1, 0, 0); fighter(135, 1, ME, 'idle', t, { bob: step(t, 12) % 6 < 3 ? 0 : 1 });
  const strike = ck(4, 0) + 0.55, k0 = seg(t, S2 + 0.15, S2 + 0.3);
  if (k0 > 0) { ptx(px, '嘴笨？', 150, 196, 32, C.white); if (t >= strike) { const k = eo(seg(t, strike, strike + 0.12)); px.fillStyle = C.red; px.fillRect(98, 182, 106 * k, 4); } }
  const zin = eio(seg(t, S3 - 0.55, S3 + 0.05)), z = 1 + 0.08 * seg(t, S2, S3 - 0.55) + 9 * zin;
  blit(P, 0, 0, LW, LH, { z, fx: 560, fy: 1240 - 60 * zin });
  scan(1 - zin);
}

// ═══ 场景 3：脑子里（全息）═══
const PART = Array.from({ length: 260 }, (_, i) => [hash(i, 71), hash(i, 72), hash(i, 73), hash(i, 74)]);
function hud(t, x0, y0, w, h, a, col = 'rgba(90,216,255,') { if (a <= 0) return; X.save(); X.strokeStyle = col + (0.7 * a) + ')'; X.lineWidth = 3; const L = 34; for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]]) { X.beginPath(); X.moveTo(cx, cy + sy * L); X.lineTo(cx, cy); X.lineTo(cx + sx * L, cy); X.stroke(); } X.restore(); }
function label(ax, ay, lx, ly, t1, t2, col, al, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = 2; X.beginPath(); X.moveTo(ax, ay); X.lineTo(lx, ly); X.lineTo(lx + (al === 'left' ? 300 : -300), ly); X.stroke(); X.fillStyle = col; X.beginPath(); X.arc(ax, ay, 6, 0, 7); X.fill(); X.restore(); T(t1, lx, ly - 20, '700 46px Sans', '#eafcff', al, a); if (t2) T(t2, lx, ly + 44, '28px Mono', col, al, a); }
function menu(t, x0, y0, items, sel, a) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = C.white; X.fillRect(x0 - 8, y0 - 8, 560 + 16, items.length * 110 + 56); X.fillStyle = C.navy; X.fillRect(x0, y0, 560, items.length * 110 + 40); X.fillStyle = C.deep; X.fillRect(x0, y0, 560, 8); X.restore();
  items.forEach(([s, col], i) => { const on = sel === i; bigPix((on && step(t, 4) % 2 === 0 ? '▶ ' : (on ? '▶ ' : '  ')) + s, x0 + 40, y0 + 100 + i * 110, 16, on ? col : '#6a6f9a', 'left', a); }); }
function sceneBrain(t) {
  // 背景：冻住的像素屋子，压暗
  px.drawImage(BG1, 0, 0); fighter(135, 1, ME, 'hit', t, {}); blit(P, 0, 0, LW, LH, { filter: 'grayscale(1) brightness(.22)' });
  X.fillStyle = 'rgba(4,10,18,.5)'; X.fillRect(0, 0, W, H);
  const inA = seg(t, S3 - 0.1, S3 + 0.3), reveal = eio(seg(t, S3, S3 + 0.7)), off = t >= ck(5, 2) - 0.1, out = 1 - seg(t, S4 - 0.35, S4);
  const kS = eio(seg(t, S4 - 0.45, S4 + 0.05)), cx = 540, cy = lerp(820, 118, kS), sc = lerp(380, 40, kS);
  // 心跳环
  for (const tb of [ck(5, 0), ck(5, 0) + 0.24, ck(5, 0) + 1.0, ck(5, 0) + 1.24, ck(5, 1) + 0.5, ck(5, 1) + 0.74]) { const u = seg(t, tb, tb + 1.0); if (u > 0 && u < 1) { X.strokeStyle = `rgba(255,59,92,${(1 - u) * 0.7 * out})`; X.lineWidth = 5 * (1 - u) + 1; X.beginPath(); X.arc(cx, cy, 120 + 380 * eo(u), 0, 7); X.stroke(); } }
  // 压力激素：从下往上冲进脑子
  const h0 = ck(5, 1) - 0.1; if (t > h0) { const ka = clamp((t - h0) / 0.4) * out * (1 - kS); for (const [a, b, c2, d] of PART) { const u = ((t - h0) * (0.35 + 0.4 * b) + a) % 1, x0 = 140 + c2 * 800, xx = lerp(x0, cx + (d - 0.5) * 380, eio(u)), yy = lerp(1900, cy + (b - 0.5) * 300, eio(u)); X.fillStyle = d < 0.5 ? `rgba(255,120,60,${ka * (1 - u) * 0.9})` : `rgba(255,59,92,${ka * (1 - u) * 0.9})`; X.fillRect(xx, yy, 5, 5); }
    T('去甲肾上腺素 ▲', 120, 1560, '30px Mono', '#ff9a6a', 'left', clamp((t - h0 - 0.2) / 0.3) * out * (1 - kS)); T('多巴胺 ▲', 960, 1560, '30px Mono', '#ff6a8a', 'right', clamp((t - h0 - 0.45) / 0.3) * out * (1 - kS)); }
  const pts = brain(t, cx, cy, sc, inA, reveal, false);
  if (kS < 0.05) {
    // 前额叶掉线：局部故障框
    if (off) { const k = seg(t, ck(5, 2) - 0.1, ck(5, 2) + 0.2); X.strokeStyle = `rgba(255,70,95,${0.9 * k})`; X.lineWidth = 3; X.setLineDash([14, 10]); X.beginPath(); X.ellipse(pts.pfc[0], pts.pfc[1], 170, 130, -0.3, 0, 7); X.stroke(); X.setLineDash([]);
      if (t < ck(5, 2) + 0.35) { for (let i = 0; i < 7; i++) { const f = step(t, 20); X.fillStyle = hash(f, i) < 0.5 ? 'rgba(255,59,92,.55)' : 'rgba(90,216,255,.4)'; X.fillRect(pts.pfc[0] - 170 + hash(f, i + 9) * 200, pts.pfc[1] - 120 + hash(f, i + 19) * 240, 40 + hash(f, i + 29) * 140, 4 + hash(f, i + 39) * 14); } } }
    label(pts.pfc[0] - 80, pts.pfc[1] - 60, 110, 330, '前额叶', off ? 'PFC · 掉线 ▼' : 'PFC', off ? C.red : C.cyan, 'left', seg(t, S3 + 0.4, S3 + 0.6) * out);
    [['组织语言', ck(5, 3)], ['工作记忆', ck(5, 3) + 0.35], ['想后果', ck(5, 3) + 0.7]].forEach(([s, t0], i) => { const a = clamp((t - t0) / 0.15) * out; if (a > 0) { T(s, 110, 440 + i * 58, '500 38px Sans', '#cfd6e0', 'left', a); T('✕', 330, 440 + i * 58, '700 38px Sans', C.red, 'left', a); } });
    // 杏仁核：越来越亮，警报环
    const ka = seg(t, ck(6, 0) - 0.1, ck(6, 0) + 0.6), rG = 95 * (1 + 0.6 * ka) * (1 + 0.15 * Math.sin(t * 16));
    const ag = X.createRadialGradient(pts.amy[0], pts.amy[1], 0, pts.amy[0], pts.amy[1], rG); ag.addColorStop(0, `rgba(255,150,40,${0.95 * inA * out})`); ag.addColorStop(0.3, `rgba(255,90,40,${0.5 * inA * out})`); ag.addColorStop(1, 'rgba(255,60,30,0)'); X.fillStyle = ag; X.beginPath(); X.arc(pts.amy[0], pts.amy[1], rG, 0, 7); X.fill();
    if (ka > 0) for (let i = 0; i < 3; i++) { const u = ((t - ck(6, 0)) * 1.2 + i / 3) % 1; if (t > ck(6, 0)) { X.strokeStyle = `rgba(255,177,90,${(1 - u) * 0.6 * out})`; X.lineWidth = 3; X.beginPath(); X.arc(pts.amy[0], pts.amy[1], 60 + 260 * u, 0, 7); X.stroke(); } }
    label(pts.amy[0], pts.amy[1], 970, 1170, '杏仁核', ka > 0 ? '警报 ▲▲▲' : 'AMYGDALA', C.amber, 'right', seg(t, ck(6, 0) - 0.1, ck(6, 0) + 0.15) * out);
    T('SCAN · 你，吵架中', 110, 250, '28px Mono', '#5f9fb2', 'left', inA * out, 4); X.fillStyle = `rgba(90,216,255,${0.3 * inA * out})`; X.fillRect(110, 272, 860, 1);
    // 只剩两个选项
    const mA = seg(t, ck(6, 1) - 0.1, ck(6, 1) + 0.1) * out; const sel = t >= ck(6, 3) - 0.05 ? 1 : t >= ck(6, 2) - 0.05 ? 0 : -1;
    menu(t, 260, 1290, [['愣住', C.cyan], ['吼回去', C.red]], sel, mA);
    if (sel === 1 && t < ck(6, 3) + 0.06) { X.fillStyle = 'rgba(255,59,92,.25)'; X.fillRect(0, 0, W, H); }
    source('Arnsten 2009 · Nature Reviews Neuroscience', inA * out, 1700);
  } else T('PFC', cx, cy + 66, '22px Mono', C.red, 'center', kS);
}

// ═══ 场景 4：当众演讲 + 心算，再做记数字的题 ═══
const [STG, stg] = mk(LW, LH); (() => { const x = stg; x.fillStyle = '#07080f'; x.fillRect(0, 0, LW, LH); for (let i = 0; i < 5; i++) { x.fillStyle = '#0d0f1c'; x.fillRect(0, 60 + i * 52, LW, 26); }
  x.fillStyle = '#1a1424'; x.fillRect(0, FLOOR, LW, LH - FLOOR); x.fillStyle = '#2a2034'; x.fillRect(0, FLOOR, LW, 3);
  // 考官的长桌
  x.fillStyle = '#d9d4c6'; x.fillRect(150, 276, 116, 6); x.fillStyle = '#2a2232'; x.fillRect(150, 282, 116, 36); x.fillStyle = '#3a3044'; x.fillRect(150, 282, 116, 2); })();
function sceneTSST(t) {
  const nb = ck(7, 1) - 0.2, chart = ck(7, 2) - 0.15, drop = ck(7, 3) - 0.05, kIn = seg(t, S4 - 0.3, S4 + 0.2);
  if (t < nb + 0.3) {
    px.drawImage(STG, 0, 0);
    // 聚光灯
    px.fillStyle = 'rgba(255,214,160,.10)'; px.beginPath(); px.moveTo(66, 0); px.lineTo(92, 0); px.lineTo(126, FLOOR + 4); px.lineTo(30, FLOOR + 4); px.fill(); px.fillStyle = 'rgba(255,214,160,.16)'; px.fillRect(34, FLOOR - 2, 88, 6);
    // 话筒
    px.fillStyle = '#555a70'; px.fillRect(104, 252, 2, 66); px.fillStyle = '#9aa0b8'; px.fillRect(102, 246, 6, 8);
    fighter(70, 1, ME, 'idle', t, { bob: step(t, 16) % 2 });
    // 汗
    if (step(t, 6) % 3 !== 0) { px.fillStyle = C.cyan; px.fillRect(92, 236 + (step(t, 8) % 6), 2, 3); }
    // 三位考官：面无表情
    for (let i = 0; i < 3; i++) { const ex = 170 + i * 34, sk = '#e6b48c'; px.fillStyle = '#c9ccd6'; px.fillRect(ex - 10, 240, 22, 38); px.fillStyle = sk; px.fillRect(ex - 6, 216, 14, 16); px.fillStyle = ['#3a2a20', '#6a6a70', '#2a1a10'][i]; px.fillRect(ex - 7, 212, 16, 5); px.fillStyle = '#1a1010'; px.fillRect(ex - 3, 222, 2, 2); px.fillRect(ex + 3, 222, 2, 2); px.fillRect(ex - 2, 228, 6, 1); px.fillStyle = '#efe6cf'; px.fillRect(ex - 6, 262, 10, 14); px.fillStyle = '#8a8a90'; px.fillRect(ex - 4, 265, 6, 1); px.fillRect(ex - 4, 268, 6, 1); }
    // 心算板
    const seq = ['1022', '1009', '996', '983', '970'], n = Math.min(seq.length, 1 + Math.floor(Math.max(0, t - ck(7, 0)) / 0.45)); pbox(px, 34, 96, 202, 70, '#0d1020'); ptx(px, '每次减 13', 135, 118, 16, C.cyan); ptx(px, seq.slice(0, n).join(' → ').slice(-22), 135, 150, 16, C.white);
    ptx(px, '当众演讲 + 心算', 135, 70, 16, C.yel);
    blit(P, 0, 0, LW, LH, { z: 1 + 0.04 * seg(t, S4, nb) });
    scan(1);
    if (kIn < 1) { X.fillStyle = `rgba(4,10,18,${1 - kIn})`; X.fillRect(0, 0, W, H); }
  }
  if (t >= nb) {
    const a = seg(t, nb, nb + 0.3); X.fillStyle = `rgba(6,7,13,${a})`; X.fillRect(0, 0, W, H);
    // 记数字：2-back
    const digits = [7, 3, 7, 1, 3, 1], cur = Math.min(digits.length - 1, Math.floor((t - nb) / 0.34));
    if (t < chart + 0.3) { const ca = a * (1 - seg(t, chart, chart + 0.3)); hud(t, 140, 300, 800, 560, ca); T('2-BACK · 记数字', 160, 360, '30px Mono', '#5f9fb2', 'left', ca, 4); T('这个数，和前面第二个一样吗？', 540, 800, '500 40px Sans', '#cfd6e0', 'center', ca);
      for (let i = 0; i <= cur; i++) { const k = back(seg(t, nb + i * 0.34, nb + i * 0.34 + 0.15)), xx = 540 + (i - cur) * 170; if (xx < 120) continue; X.save(); X.globalAlpha = ca * (i === cur ? 1 : 0.35); X.translate(xx, 590); X.scale(k, k); X.fillStyle = i === cur ? C.white : '#3a3f5a'; X.fillRect(-70, -110, 140, 200); X.restore(); bigPix(String(digits[i]), xx, 640, 32, i === cur ? C.ink : C.white, 'center', ca * (i === cur ? 1 : 0.35) * (k > 0.3 ? 1 : 0)); } }
    // 两组对比（示意）
    if (t >= chart) { const ba = seg(t, chart, chart + 0.3), gr = eo(seg(t, chart + 0.1, chart + 0.6)), dr = eo(seg(t, drop, drop + 0.35)), base = 1340;
      hud(t, 140, 420, 800, 1040, ba); T('记数字的正确率', 540, 520, '700 46px Sans', '#eafcff', 'center', ba); T('示意', 900, 520, '26px Mono', '#5f7488', 'right', ba);
      const bar = (xx, hgt, col, name) => { X.save(); X.globalAlpha = ba; X.fillStyle = col; X.fillRect(xx - 90, base - hgt, 180, hgt); for (let yy = base - hgt; yy < base; yy += 8) { X.fillStyle = 'rgba(0,0,0,.18)'; X.fillRect(xx - 90, yy + 6, 180, 2); } X.restore(); T(name, xx, base + 70, '700 40px Sans', '#cfd6e0', 'center', ba); };
      bar(370, 640 * gr, C.cyan, '没紧张'); bar(710, (640 - 240 * dr) * gr, C.red, '刚紧张完');
      if (dr > 0) { bigPix('▼', 710, base - 400 * gr - 20, 32, C.red, 'center', dr); }
      X.fillStyle = `rgba(90,216,255,${0.4 * ba})`; X.fillRect(220, base, 640, 2); }
    source('Schoofs 等 2008 · Psychoneuroendocrinology · 40 名男性', a, 1700);
  }
}

// ═══ 场景 5：吵完去洗澡 ═══
const ICONS = ['🍜', '★', '♪', '?', '猫', '☁', '…'];
function sceneShower(t) {
  const back2 = ck(8, 2) - 0.1, wander = ck(9, 0), idea = ck(9, 3) + 0.2, line = ck(10, 0) - 0.1;
  px.drawImage(BG2, 0, 0);
  for (let i = 0; i < 110; i++) { const sp = 260 + hash(i, 21) * 120, xx = (hash(i, 22) * LW + (t - S5) * 18) % LW | 0, yy = ((hash(i, 23) * 400 + (t - S5) * sp) % 300) + 66 | 0; px.fillStyle = hash(i, 24) < 0.3 ? '#cdeffc' : '#4a9ab8'; px.fillRect(xx, yy, 1, 4); }
  // 水汽
  for (let i = 0; i < 30; i++) { const u = ((t - S5) * 0.08 + hash(i, 81)) % 1; px.fillStyle = `rgba(200,235,245,${0.08 * Math.sin(u * Math.PI)})`; px.fillRect(hash(i, 82) * LW | 0, (FLOOR - u * 220) | 0, 10 + hash(i, 83) * 20 | 0, 3); }
  fighter(118, 1, ME, 'idle', t, { bob: step(t, 4) % 4 < 2 ? 0 : 1 });
  // 毛巾
  px.fillStyle = '#e8e2d2'; px.fillRect(118 - 3 * 7 + 2, FLOOR - 9 * 7 - 2, 6 * 7 - 4, 6);
  // 念头泡泡：脑子开小差
  const head = [130, 196];
  if (t >= wander) { const n = Math.min(7, 1 + Math.floor((t - wander) / 0.55));
    for (let i = 0; i < n; i++) { const t0 = wander + i * 0.55, u = t - t0; let bx = head[0] + Math.sin(u * 0.9 + i * 2.1) * 70 + (hash(i, 91) - 0.5) * 120, by = head[1] - 30 - u * 18 - hash(i, 92) * 80;
      if (t >= idea) { const k = eio(seg(t, idea, idea + 0.5)); const tx = 170, ty = 120; bx = lerp(bx, tx, k * (i === 3 ? 1 : 0.0)); by = lerp(by, ty, k * (i === 3 ? 1 : 0)); }
      const lit = t >= idea && i === 3, al = t >= line ? (lit ? 1 : 1 - seg(t, line, line + 0.3)) : 1; if (al <= 0) continue;
      px.globalAlpha = al; const r = lit ? 13 : 10; px.fillStyle = lit ? C.yel : '#e8f4f8'; px.fillRect(bx - r | 0, by - r + 2 | 0, r * 2, r * 2 - 4); px.fillRect(bx - r + 2 | 0, by - r | 0, r * 2 - 4, r * 2); px.fillStyle = lit ? '#fff3c4' : '#ffffff'; px.fillRect(bx - r + 3 | 0, by - r + 3 | 0, 3, 3);
      ptx(px, lit ? '！' : ICONS[i % ICONS.length], bx | 0, by + 6 | 0, 16, lit ? C.ink : '#3a4a66', 'center', lit ? C.yel : '#e8f4f8'); px.globalAlpha = 1; }
    // 小尾巴
    if (t < line) { px.fillStyle = '#e8f4f8'; px.fillRect(head[0] + 6, head[1] - 18, 3, 3); px.fillRect(head[0] + 12, head[1] - 26, 4, 4); } }
  // 那句话冒出来
  if (t >= line) { const k = back(seg(t, line, line + 0.2)); px.save(); px.translate(160, 120); px.scale(k, k); pbox(px, -96, -18, 192, 30, '#1b1d3c'); ptx(px, '你先把话说完！', 0, 3, 16, C.yel); px.restore(); }
  blit(P, 0, 0, LW, LH, { z: 1 + 0.05 * seg(t, S5, S6) });
  scan(1);
  // HUD 脑图标：红 → 青
  const on = t >= back2, k = seg(t, back2, back2 + 0.3), r = on ? 40 + 6 * Math.sin(t * 6) : 40;
  brain(t, 540, 150, 46, 1, 1, on ? 1 : 0); T(on ? 'PFC ON' : 'PFC OFF', 540, 230, '24px Mono', on ? C.cyan : C.red, 'center', 1);
  if (k > 0 && k < 1) { X.strokeStyle = `rgba(90,216,255,${1 - k})`; X.lineWidth = 4; X.beginPath(); X.arc(540, 150, 50 + 160 * eo(k), 0, 7); X.stroke(); }
  // 第一次进场：回合卡
  const ca = seg(t, S5, S5 + 0.15) * (1 - seg(t, S5 + 1.0, S5 + 1.3)); bigPix('吵完以后', 540, 760, 32, C.white, 'center', ca); bigPix('浴室', 540, 880, 16, C.cyan, 'center', ca);
  source('Baird 等 2012 · Psychological Science', seg(t, wander, wander + 0.3), 1700);
  if (t < S5 + 0.2) { X.fillStyle = `rgba(6,7,13,${1 - seg(t, S5 - 0.1, S5 + 0.2)})`; X.fillRect(0, 0, W, H); }
}

// ═══ 场景 6：那吵的时候怎么办 → ROUND 3 ═══
function sceneHow(t) {
  px.drawImage(BG1, 0, 0); fighter(62, 1, ME, 'idle', t, { bob: step(t, 12) % 6 < 3 ? 0 : 1 }); fighter(208, -1, FOE, 'idle', t, { bob: step(t, 12) % 6 < 3 ? 1 : 0 });
  blit(P, 0, 0, LW, LH, { filter: 'brightness(.45)' }); scan(1);
  const k = back(seg(t, ck(11, 0), ck(11, 0) + 0.2)); X.save(); X.translate(540, 700); X.scale(k, k); bigPix('ROUND 3', 0, 0, 32, C.white); bigPix('吵架现场', 0, 120, 16, C.cyan); X.restore();
  const q = seg(t, ck(11, 0) + 0.3, ck(11, 0) + 0.5); bigPix('?', 540, 1180 + Math.sin(t * 8) * 10, 32, C.yel, 'center', q);
}

// ═══ 场景 7：给情绪挑个词 ═══
const FACE = ['................', '....########....', '..##########....', '.############...', '.##..####..###..', '.#.##.##.##.##..', '.##..####..###..', '.##@@####@@###..', '.##.#.##.#.###..', '.#############..', '.####......###..', '.###.######.##..', '..############..', '...##########...', '.....######.....', '................'];
function sceneLabel(t) {
  X.fillStyle = '#05080e'; X.fillRect(0, 0, W, H); scan(0.6);
  const fIn = ck(12, 1) - 0.15, pick = ck(12, 2) - 0.1, chosen = ck(12, 3) - 0.08, calm = ck(12, 4) - 0.1, a = seg(t, S7, S7 + 0.3) * (1 - seg(t, S8 - 0.3, S8));
  T('LAB · 脑成像实验', 110, 250, '28px Mono', '#5f9fb2', 'left', a, 4); X.fillStyle = `rgba(90,216,255,${0.3 * a})`; X.fillRect(110, 272, 860, 1);
  hud(t, 250, 330, 580, 580, a * seg(t, S7 + 0.1, S7 + 0.4));
  // 生气的脸：逐行扫出来
  const rv = seg(t, fIn, fIn + 0.5), sz = 30;
  FACE.forEach((row, j) => { if (j / FACE.length > rv) return; [...row].forEach((ch, i) => { if (ch === '.') return; X.fillStyle = ch === '@' ? '#2a0a10' : (j > 9 && j < 12 && ch === '#' && i > 3 && i < 12) ? '#c92a3a' : '#e0504f'; X.globalAlpha = a; X.fillRect(300 + i * sz, 380 + j * sz, sz - 2, sz - 2); }); }); X.globalAlpha = 1;
  // 眉毛（压下来）
  if (rv > 0.4) { X.fillStyle = '#2a0a10'; X.globalAlpha = a; X.save(); X.translate(390, 485); X.rotate(0.35); X.fillRect(-60, -8, 110, 18); X.restore(); X.save(); X.translate(630, 485); X.rotate(-0.35); X.fillRect(-50, -8, 110, 18); X.restore(); X.globalAlpha = 1; }
  // 两个词
  if (t >= pick) { const k = seg(t, pick, pick + 0.2), sel = t >= chosen; [['愤怒', 360], ['害怕', 720]].forEach(([s, xx], i) => { const on = sel && i === 0; X.save(); X.globalAlpha = k * a * (sel && i === 1 ? 0.35 : 1); X.fillStyle = on ? C.yel : C.navy; X.fillRect(xx - 150, 990, 300, 130); X.strokeStyle = on ? C.yel : C.white; X.lineWidth = 6; X.strokeRect(xx - 150, 990, 300, 130); X.restore(); bigPix(s, xx, 1092, 16, on ? C.ink : C.white, 'center', k * a * (sel && i === 1 ? 0.35 : 1)); });
    if (sel) { const kk = back(seg(t, chosen, chosen + 0.2)); bigPix('▶', 180, 1092, 16, C.yel, 'center', a * kk); } }
  // 杏仁核反应变小（示意）
  if (t >= calm - 0.4) { const ka = seg(t, calm - 0.4, calm - 0.1) * a, dn = eo(seg(t, calm, calm + 0.7));
    const r = 110 * (1 - 0.45 * dn) * (1 + 0.1 * Math.sin(t * 14)), g = X.createRadialGradient(540, 1400, 0, 540, 1400, r * 1.6); g.addColorStop(0, `rgba(255,150,40,${0.95 * ka})`); g.addColorStop(0.35, `rgba(255,90,40,${0.45 * ka})`); g.addColorStop(1, 'rgba(255,60,30,0)'); X.fillStyle = g; X.beginPath(); X.arc(540, 1400, r * 1.6, 0, 7); X.fill();
    T('杏仁核的反应', 540, 1590, '700 42px Sans', '#eafcff', 'center', ka); X.fillStyle = `rgba(255,177,90,${0.25 * ka})`; X.fillRect(290, 1620, 500, 16); X.fillStyle = `rgba(255,177,90,${ka})`; X.fillRect(290, 1620, 500 * (1 - 0.35 * dn), 16); T('示意', 800, 1660, '24px Mono', '#5f7488', 'right', ka); }
  source('Lieberman 等 2007 · Psychological Science', a * seg(t, fIn, fIn + 0.3), 1730);
}

// ═══ 场景 8：第三回合，按暂停 ═══
function sceneR3(t) {
  const shoutA = S8 + 0.1, pause = ck(13, 2) - 0.08, honest = ck(14, 0) - 0.1, load = ck(14, 1) - 0.1, ok = ck(14, 2) + 0.2;
  const paused = t >= pause, ft = paused ? pause : t, f12 = step(ft, 12), bob = f12 % 6 < 3 ? 0 : 1;
  px.drawImage(BG1, 0, 0);
  fighter(62, 1, ME, paused ? 'stop' : 'idle', t, { bob: paused ? 0 : bob });
  fighter(paused ? 196 : 208 - 12 * eo(seg(t, shoutA, shoutA + 0.4)), -1, FOE, t > shoutA && !paused ? 'shout' : (paused ? 'shout' : 'idle'), ft, { bob: paused ? 0 : (bob + 1) % 2 });
  hpbar(10, 1, 1, C.yel, false, '你'); hpbar(148, 1, 1, C.yel, true, '对方'); ptx(px, 'R3', LW / 2, 22, 16, C.white);
  // 对方：你什么意思？
  if (t >= shoutA) { const n = Math.min(6, Math.floor((t - shoutA) / 0.1) + 1); pbox(px, 128, 170, 128, 22, C.ink); ptx(px, '你什么意思？'.slice(0, n), 192, 187, 16, C.yel); }
  // 你：等一下，我有点上头。
  if (paused) { const k = back(seg(t, pause, pause + 0.18)); px.save(); px.translate(84, 150); px.scale(k, k); pbox(px, -62, -36, 124, 44, '#1b1d3c'); ptx(px, '等一下，', 0, -17, 16, C.white); ptx(px, '我有点上头。', 0, 3, 16, C.cyan); px.restore(); }
  const [dx, dy] = shake(t, [[pause, 0.2, 14]]);
  blit(P, 0, 0, LW, LH, { dx, dy, filter: paused ? `saturate(${lerp(1, 0.35, seg(t, pause, pause + 0.3))}) brightness(${lerp(1, 0.8, seg(t, pause, pause + 0.3))})` : 'none' });
  scan(1);
  if (paused) { // 暂停：时间停住
    const k = back(seg(t, pause + 0.05, pause + 0.25)); X.save(); X.translate(540, 560); X.scale(k, k); bigPix('PAUSE', 0, 0, 32, C.white); X.fillStyle = C.white; X.fillRect(-46, 40, 30, 90); X.fillRect(16, 40, 30, 90); X.restore();
    if (t < pause + 0.08) { X.fillStyle = 'rgba(90,216,255,.3)'; X.fillRect(0, 0, W, H); } }
  // 诚实标签
  if (t >= honest) { const k = back(seg(t, honest, honest + 0.18)); X.save(); X.translate(540, 1240); X.rotate(-0.04); X.scale(k, k); X.strokeStyle = C.amber; X.lineWidth = 5; X.strokeRect(-330, -56, 660, 96); T('这一招：没在吵架里实测过', 0, 10, '700 44px Sans', C.amber, 'center', 1); X.restore(); }
  // 前额叶载入
  if (t >= load - 0.2) { const a = seg(t, load - 0.2, load + 0.1), u = eio(seg(t, load, ok)), on = t >= ok;
    brain(t, 540, 1480, 120, a, 1, on ? 1 : 0); X.fillStyle = `rgba(90,216,255,${0.25 * a})`; X.fillRect(290, 1640, 500, 18); X.fillStyle = on ? C.cyan : `rgba(90,216,255,${a})`; X.fillRect(290, 1640, 500 * u, 18);
    T(on ? '前额叶 · 上线' : '前额叶 · 载入中', 540, 1720, '700 40px Sans', on ? C.cyan : '#cfd6e0', 'center', a);
    const kk = seg(t, ok, ok + 0.5); if (kk > 0 && kk < 1) { X.strokeStyle = `rgba(90,216,255,${1 - kk})`; X.lineWidth = 5; X.beginPath(); X.arc(540, 1480, 130 + 260 * eo(kk), 0, 7); X.stroke(); } }
  if (t < S8 + 0.25) glitch(t, 1 - seg(t, S8, S8 + 0.25), 7);
}

// ═══ 场景 9：结尾 ═══
const AV = new Image(); AV.src = 'assets/leo-avatar.jpg'; await AV.decode().catch(() => {});
function sceneEnd(t) {
  const k = t - S9, push = 1.12 + 0.05 * eio(clamp(k / 5)); X.save(); X.translate(600, 620); X.scale(push, push); X.translate(-600, -620); X.drawImage(STAIR.c, 0, 0, W, H);
  const { vx, vy } = STAIR, fl = 0.96 + 0.04 * Math.sin(t * 9); X.fillStyle = `rgba(255,214,160,${fl})`; X.fillRect(vx - 78, vy - 300, 156, 330);
  X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(vx, vy - 120, 10, vx, vy - 60, 900); g.addColorStop(0, `rgba(255,178,96,${0.6 * fl})`); g.addColorStop(1, 'rgba(255,178,96,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  // 像素小人走到了门口
  const sx = 588, sy = 560, u = 7, Rr = (ax, ay, w, h, col) => { X.fillStyle = col; X.fillRect(Math.round(sx + ax * u), Math.round(sy + ay * u), Math.round(w * u), Math.round(h * u)); }; const dim = '#090a12', rim = 'rgba(255,190,120,.9)';
  Rr(-3, -9, 6, 5, dim); Rr(-2, -13, 4.5, 4, dim); Rr(-2.6, -14, 5.2, 1.4, dim); Rr(-3, -4, 2, 4, dim); Rr(1, -4, 2, 4, dim); Rr(-2, -14.2, 4.6, 0.3, rim); Rr(2.2, -13, 0.3, 4, rim);
  X.restore();
  bars(230);
  // Leo 名片
  const la = seg(t, LN(15) - 0.15, LN(15) + 0.2) * (1 - seg(t, ck(16, 2) - 0.5, ck(16, 2) - 0.2)); if (la > 0) { X.save(); X.globalAlpha = la; X.beginPath(); X.arc(540, 1320, 86, 0, 7); X.clip(); X.drawImage(AV, 454, 1234, 172, 172); X.restore(); X.save(); X.globalAlpha = la; X.strokeStyle = 'rgba(255,190,120,.8)'; X.lineWidth = 3; X.beginPath(); X.arc(540, 1320, 90, 0, 7); X.stroke(); X.restore(); T('Leo', 540, 1480, '900 64px Sans', '#f1e4cc', 'center', la); T('人为什么会这样', 540, 1540, '500 34px Sans', '#a8957a', 'center', la, 6); }
  // 最后一句
  const kq = seg(t, ck(16, 2) - 0.15, ck(16, 2) + 1.1); if (kq > 0) T('等我一下。', 540, 1420, '900 120px "Noto Serif SC"', '#f1e4cc', 'center', eo(clamp(kq * 1.6)), lerp(60, 20, eo(kq)));
  caption2(t, 1830, true);
  if (t > END - 0.5) { X.fillStyle = `rgba(0,0,0,${seg(t, END - 0.5, END - 0.05)})`; X.fillRect(0, 0, W, H); }
}

// ── 正片调度 + 段落之间的衔接 ─────────────
function main(t) {
  X.setTransform(DPR, 0, 0, DPR, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none'; X.fillStyle = C.ink; X.fillRect(0, 0, W, H);
  if (t < S2) { sceneDiderot(t);
    const bh = 230; bars(bh); T('18 世纪 · 巴黎', 540, 150, '500 40px "Noto Serif SC"', '#c9b28a', 'center', seg(t, S1 + 0.2, S1 + 0.6) * (1 - seg(t, S2 - 1.5, S2 - 1.1)), 10);
    source('狄德罗《演员的悖论》', seg(t, S1 + 0.6, S1 + 1.0), 1760);
    caption2(t, 1830, true);
    // 从片名淡进来
    if (t < S1 + 0.45) { X.save(); X.globalAlpha = 1 - seg(t, S1, S1 + 0.45); opening(Math.min(t, 10.75)); X.restore(); }
  } else if (t < S3) { sceneMouth(t); const bh = 230 * (1 - eio(seg(t, S2, S2 + 0.4))); bars(bh); caption2(t, 1830, false); if (t > S3 - 0.15) glitch(t, 0.8, 5); }
  else if (t < S4) { sceneBrain(t); caption2(t, 1830, false); }
  else if (t < S5) { sceneTSST(t); caption2(t, 1830, false); }
  else if (t < S6) { sceneShower(t); caption2(t, 1830, false); if (t > S6 - 0.12) glitch(t, 0.9, 6); }
  else if (t < S7) { sceneHow(t); caption2(t, 1830, false); if (t > S7 - 0.1) glitch(t, 0.7, 8); }
  else if (t < S8) { sceneLabel(t); caption2(t, 1830, false); }
  else if (t < S9) { sceneR3(t); caption2(t, 1830, false); if (t > S9 - 0.12) glitch(t, 0.8, 9); }
  else sceneEnd(t);
  film(t);
}
window.render = (t) => { if (t < S1) { opening(t); film(t); } else main(t); };
