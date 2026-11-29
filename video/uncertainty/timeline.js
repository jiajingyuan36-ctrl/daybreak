// 下一期：全片事件表（秒），全部由配音的真实时间推出（vo.js）。画面和音效共用。
import { VO } from './vo.js';
export const DUR = VO.DUR;
export const L = VO.lines;
const at = (i, f = 0) => L[i].t0 + (L[i].t1 - L[i].t0) * f;
export const T = {
  countIn: L[3].t0 + 0.5, countOut: at(3, 0.75), counterIn: at(3, 0.75),
  expIn: L[4].t0, tap: L[5].t0 + 2.6, reveal: L[6].t0 + 0.1, zap: L[6].t0 + 0.9,
  resIn: L[8].t0, peak: at(8, 0.6),
  youIn: L[10].t0, morph: L[10].t0 + 0.6, phoneBack: L[12].t0, freeze: at(12, 0.75),
  tipIn: L[13].t0, timerGo: at(13, 0.6),
  askIn: L[14].t0, opt: [L[15].t0, L[15].t0 + 1.45, L[15].t0 + 2.9],
  endIn: L[16].t0, follow: at(16, 0.5), next: L[17].t0,
};
// 手机每翻一次的时间点（背 → 正 → 背 ……），开头第一次翻过来；「再扣回去」；「又翻过来」；之后越翻越快
const F = [L[0].t0 + 0.3, L[3].t0 + 0.05, at(3, 0.75), at(3, 0.75) + 0.45, at(3, 0.75) + 0.75, at(3, 0.75) + 1.0, at(3, 0.75) + 1.2];
{ let t = T.phoneBack + 0.4, iv = 0.32; const fast = []; while (t < T.freeze - 0.25) { fast.push(t); t += iv; iv = Math.max(0.16, iv * 0.9); } if (fast.length % 2) fast.pop(); F.push(...fast); }
export const FLIPS = F;
export const SHAKES = [0.05, 0.36, ...F, L[1].t0, at(2, 0.7), T.tap, T.peak, T.morph, T.timerGo, T.follow];
export const BIG = [T.zap, T.freeze];
export const CUES = [
  { t: 0.05, sfx: 'buzz' }, { t: 0.36, sfx: 'buzz' },
  ...F.map(t => ({ t, sfx: 'flip' })),
  { t: F[0] + 0.3, sfx: 'pop' }, { t: L[1].t0, sfx: 'no' }, { t: at(2, 0.3), sfx: 'typing' }, { t: at(2, 0.7), sfx: 'thud' },
  ...Array.from({ length: 10 }, (_, i) => ({ t: T.countIn + i * (T.countOut - 0.4 - T.countIn) / 10, sfx: 'tick' })),
  { t: T.expIn, sfx: 'whoosh' }, { t: L[5].t0, sfx: 'whoosh' }, { t: T.tap, sfx: 'click' }, { t: T.reveal, sfx: 'flip' }, { t: T.zap, sfx: 'zap' },
  ...[0.2, 0.8, 1.4, 2.0, 2.5].map(d => ({ t: L[7].t0 + d, sfx: 'tick' })),
  { t: T.resIn + 0.4, sfx: 'draw' }, { t: T.peak, sfx: 'pop' }, { t: L[9].t0, sfx: 'draw' },
  { t: T.morph, sfx: 'whoosh' }, { t: T.freeze, sfx: 'hit' },
  { t: T.timerGo, sfx: 'click' }, ...T.opt.map(t => ({ t, sfx: 'pop' })), { t: T.follow, sfx: 'click' }, { t: T.follow + 0.2, sfx: 'bell' }, { t: T.next, sfx: 'pop' },
];
export const SHOTS = [
  { id: 'hook', t0: 0, t1: T.expIn }, { id: 'exp', t0: T.expIn, t1: T.resIn }, { id: 'res', t0: T.resIn, t1: T.youIn },
  { id: 'you', t0: T.youIn, t1: T.tipIn }, { id: 'tip', t0: T.tipIn, t1: T.askIn }, { id: 'ask', t0: T.askIn, t1: T.endIn }, { id: 'end', t0: T.endIn, t1: DUR },
];
export const HOLDS = [[T.next + 1.0, DUR]];
export const DROPS = [];
