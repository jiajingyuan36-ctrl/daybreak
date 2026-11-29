// 聚光灯效应：全片事件表。所有时间都从口播的真实起止时间推出来（vo.js），画面和音效共用这一份。
import { VO } from './vo.js';
export const DUR = VO.DUR;
export const L = VO.lines;                       // L[i].t0 / L[i].t1 / L[i].text
export const at = (i, frac = 0) => L[i].t0 + (L[i].t1 - L[i].t0) * frac;
export const b = n => n; export const BPM = 60, BEAT = 1, BAR = 4;
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

// 心跳：从第 0 帧开始，越跳越快，「我直接说结论」一出来就停
const BEATS = []; { let t = 0.05, iv = 0.92; const stop = L[3].t0 - 0.1; while (t < stop) { BEATS.push(t); t += iv; iv = Math.max(0.42, iv * 0.955); } }
export const HEARTBEATS = BEATS;
export const T = {
  drop: 0.05,
  macroLock: 1.9,
  coverIn: 2.9, coverOut: 3.9,
  zoomOut: L[1].t0 - 0.25,
  sightIn: [L[1].t0, L[1].t1],
  coverHand: [L[2].t0 + 0.8, L[2].t0 + 2.2],
  stop: L[3].t0 - 0.1,
  snap: at(3, 0.42),
  plate: L[4].t0, shirtReveal: [L[5].t0, L[5].t1], medal: at(6, 0.35),
  intoRoom: L[7].t0,
  boxesIn: at(8, 0.3), guess: at(9, 0.45), real: at(10, 0.55), bars: L[11].t0,
  dark: L[12].t0 + 0.4, title: at(12, 0.72), chase: [L[13].t0, L[13].t1],
  whyMacro: L[14].t0, whyLock: at(15, 0.25), expand: [L[16].t0, L[16].t1], shrink: at(17, 0.5),
  askRoom: L[18].t0, glyph1: at(19, 0.25), glyph2: at(19, 0.65), forget: at(20, 0.2), sharp: L[21].t0,
  sig: [L[22].t0, L[22].t1], boy: at(23, 0.15), girl: at(24, 0.1), clear: L[25].t0,
  lift: [L[26].t0, at(26, 0.6)], scan: [at(26, 0.55), at(27, 0.7)], zero: at(27, 0.75),
  last: L[28].t0, card: L[28].t1 + 0.5,
};
// 给音效用的事件
export const CUES = [
  ...BEATS.map(t => ({ t, sfx: 'heart' })),
  { t: T.drop, sfx: 'drop' }, { t: T.macroLock, sfx: 'lock' }, { t: T.zoomOut, sfx: 'whoosh' },
  { t: T.snap, sfx: 'snap' }, { t: T.medal, sfx: 'lock' },
  ...Array.from({ length: 8 }, (_, i) => ({ t: T.guess + i * 0.11, sfx: 'tick' })),
  ...Array.from({ length: 4 }, (_, i) => ({ t: T.real + i * 0.22, sfx: 'untick' })),
  { t: T.bars, sfx: 'hit' }, { t: T.title, sfx: 'swell' }, { t: T.whyLock, sfx: 'lock' }, { t: T.shrink, sfx: 'whoosh' },
  { t: T.forget, sfx: 'scatter' }, { t: T.sharp, sfx: 'low' },
  { t: T.sig[0], sfx: 'chord' }, { t: T.boy + 0.5, sfx: 'lock' }, { t: T.girl + 0.4, sfx: 'lock' },
  ...Array.from({ length: 7 }, (_, i) => ({ t: T.scan[0] + i * (T.scan[1] - T.scan[0]) / 7, sfx: 'tick' })),
  { t: T.last, sfx: 'heartSlow' },
];
export const SHOTS = [
  { id: 'hookMacro', t0: 0, t1: T.zoomOut + 0.25 },
  { id: 'hookRoom', t0: T.zoomOut + 0.25, t1: T.plate },
  { id: 'plate', t0: T.plate, t1: T.intoRoom },
  { id: 'count', t0: T.intoRoom, t1: L[12].t0 },
  { id: 'name', t0: L[12].t0, t1: T.whyMacro },
  { id: 'why', t0: T.whyMacro, t1: T.askRoom },
  { id: 'ask', t0: T.askRoom, t1: T.sig[0] },
  { id: 'sig', t0: T.sig[0], t1: L[26].t0 },
  { id: 'end', t0: L[26].t0, t1: DUR },
];
export const HOLDS = [[T.card, DUR]];
export const DROPS = [T.snap, T.bars];
