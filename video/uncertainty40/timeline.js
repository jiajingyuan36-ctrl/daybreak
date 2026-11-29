// 40 秒版：事件表（秒），由配音真实时间推出（vo.js）。
import { VO } from './vo.js';
export const DUR = VO.DUR;
export const L = VO.lines;
const at = (i, f = 0) => L[i].t0 + (L[i].t1 - L[i].t0) * f;
export const T = {
  lock: L[0].t1 + 0.15,            // 屏幕熄掉
  light: L[1].t0 + 0.15,           // 手机一亮：锁屏 + 外卖通知（提示音）
  downA: L[3].t0 - 0.35,           // 扣下去（翻面）
  upA: at(3, 0.42),                // 硬切：又翻过来，锁屏还是 22:14（无声）
  exp: L[4].t0 - 0.15,             // 硬切到实验
  reveal: L[5].t0 + 0.2, zap: at(5, 0.62),
  choice: L[6].t0, answer: L[7].t0 + 0.2,
  morph: L[8].t0, holdSent: at(8, 0.7),
  meal: L[11].t0 - 0.1, down: L[11].t0 + 0.5, lid: L[12].t0 + 0.2, glow: L[12].t1 + 0.5, sign: L[12].t1 + 0.2,
};
export const SHAKES = [T.downA, T.reveal, T.answer, T.down];
export const BIG = [T.zap];
export const CUES = [
  { t: T.light, sfx: 'ding' }, { t: T.downA, sfx: 'flip' }, { t: T.exp, sfx: 'whoosh' }, { t: T.reveal, sfx: 'flip' }, { t: T.zap, sfx: 'zap' },
  { t: T.choice, sfx: 'pop' }, { t: T.answer, sfx: 'pop' }, { t: T.morph, sfx: 'whoosh' }, { t: T.down, sfx: 'flip' }, { t: T.meal, sfx: 'bag' },
];
export const SHOTS = [{ id: 'all', t0: 0, t1: DUR }];
export const HOLDS = [[T.sign + 0.8, DUR]];
export const DROPS = [];
