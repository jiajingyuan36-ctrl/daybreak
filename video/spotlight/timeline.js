// 聚光灯效应：时间表（秒）。配音做出来后按真实句段回填。
export const DUR = 60;
export const b = n => n; // 本片按秒排，不按节拍
export const BPM = 60, BEAT = 1, BAR = 4;
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;
export const SHOTS = [
  { id: 'macro', t0: 0, t1: 9.5 },
  { id: 'spot', t0: 9.5, t1: 13 },
  { id: 'room', t0: 13, t1: 38.6 },
  { id: 'sig', t0: 38.6, t1: 48 },
  { id: 'end', t0: 48, t1: 60 },
];
export const CUES = [];
export const HOLDS = [[39, 43]];
export const DROPS = [];
