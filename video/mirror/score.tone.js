// score.tone.js — 配乐：一架钢琴（Salamander，CC BY 3.0）+ 一层很淡的铺底。
// 声音对标：坂本龙一《async》时期的独奏钢琴，学留白、单音、长混响；不学旋律。
// 调：降 E 利底亚（A 还原）。动机「降B–D–A」停在 #4 上，像一个没问完的问题；
// 全片一直不解决，直到最后「[]」出现时才落到降 E。曲线：累加（清单、金色、点子越来越密）→ 砍下去那一拍 → 抽空。
import { DUR, BPM, T, bar, b } from './timeline.js';
export { DUR };

export default async function score(Tone, kit) {
  kit.transport.bpm.value = BPM;
  const verb = new Tone.Reverb({ decay: 5.5, wet: 0.36, preDelay: 0.02 }).toDestination();
  const glue = new Tone.Compressor({ threshold: -20, ratio: 2.5, attack: 0.02, release: 0.3 }).connect(verb);
  const piano = new Tone.Sampler({ urls: kit.salamander(), baseUrl: kit.baseUrl('salamander'), release: 2.2 }).connect(glue);
  const padF = new Tone.Filter({ frequency: 1100, type: 'lowpass', rolloff: -24 }).connect(verb);
  const pad = new Tone.PolySynth(Tone.AMSynth, { harmonicity: 1.0, oscillator: { type: 'sine' }, envelope: { attack: 2.2, decay: 0.5, sustain: 0.8, release: 3.5 }, volume: -24 }).connect(padF);
  await kit.loaded();

  const P = (n, t, d = 2.5, v = 0.5) => piano.triggerAttackRelease(n, d, t, v);
  const Q = ['Bb4', 'D5', 'A4'];       // 问
  const ANS = ['Bb4', 'D5', 'Eb5'];    // 答
  const motif = (t0, notes, v = 0.42, step = b(1)) => notes.forEach((n, i) => P(n, t0 + i * step, 3.2, v * (i === 2 ? 0.85 : 1)));

  // ── 1 输入框（0–6.7）：几乎没有音乐，只有发出去那一下
  P('G5', 0.15, 3, 0.18);
  P(['Eb2', 'Bb2'], T.send, 5, 0.42);
  P(['G3', 'Bb3', 'D4'], 3.6, 4, 0.3);          // 「先说实话」
  // ── 2 仓库（6.7–13.3）：动机第一次出现，低音持续降 E
  motif(bar(2) + 0.2, Q, 0.4);
  P('Eb2', bar(2), 6.6, 0.3);
  motif(bar(3) + 0.2 + b(0.5), ['G4', 'Bb4', 'A4'], 0.32);
  // ── 3 清单（13.3–26.7）：铺底进来，钢琴八分音符琶音，划线越来越快
  const prog = [['Eb3', 'G3', 'Bb3', 'D4', 'A4'], ['C3', 'Eb3', 'G3', 'Bb3', 'D4'], ['Ab2', 'C3', 'Eb3', 'G3', 'A3'], ['Bb2', 'Eb3', 'F3', 'Bb3', 'C4']];
  for (let k = 0; k < 4; k++) {
    const t0 = bar(4 + k), ch = prog[k];
    pad.triggerAttackRelease(ch.slice(1, 4), bar(1) * 0.98, t0, 0.5);
    P(ch[0].replace('3', '2'), t0, 3.3, 0.28);
    const arp = [ch[1], ch[3], ch[4], ch[2], ch[3], ch[4], ch[3], ch[2]];
    arp.forEach((n, i) => P(Tone.Frequency(n).transpose(12).toNote(), t0 + b(i * 0.5), 1.2, 0.16 + 0.05 * k + (i === 0 ? 0.05 : 0)));
  }
  motif(bar(6) + b(2), Q, 0.36);                 // 引用留言时，问题又出现一次
  // ── 4 金色（26.7–36.7）：高音区，落定时一个开放和弦
  for (let k = 0; k < 3; k++) {
    const t0 = bar(8 + k);
    pad.triggerAttackRelease(k === 1 ? ['Eb3', 'Bb3', 'D4'] : ['F3', 'A3', 'D4'], bar(1) * 0.98, t0, 0.5);
    P(k === 1 ? 'Eb2' : 'F2', t0, 3.3, 0.26);
  }
  ['D6', 'A5', 'Bb5', 'F5', 'G5', 'D5'].forEach((n, i) => P(n, T.swatchA + i * 0.26, 1.6, 0.13));
  ['G5', 'F5', 'D5', 'Bb4'].forEach((n, i) => P(n, T.merge + i * 0.28, 1.4, 0.15));
  P(['Eb2', 'Bb2', 'G3', 'D4', 'A4'], T.mergeB, 5, 0.42);
  motif(34.25, ['D5', 'Eb5', 'D5'], 0.24);
  // ── 5 点子（36.7–45）：越来越密，砍下去前一拍全停，砍下去是全片最重的一下
  pad.triggerAttackRelease(['Ab2', 'Eb3', 'G3', 'C4'], 1.6, bar(11), 0.55);
  const busy = ['C5', 'Eb5', 'G5', 'Bb5', 'A5', 'G5', 'Eb5', 'D5'];
  for (let i = 0; i < 24; i++) {
    const t = bar(11) + b(i * 0.5);
    if (t >= T.slash - b(1)) break;              // 一拍空白
    P(busy[i % 8], t, 0.9, 0.12 + i * 0.007);
    if (i % 4 === 0) P(i % 8 === 0 ? 'Ab2' : 'Bb2', t, 1.8, 0.24);
  }
  P(['Eb1', 'Eb2', 'Bb2', 'G3', 'D4'], T.slash, 6, 0.82);
  P(['A4', 'D5'], T.slash + b(1.5), 3, 0.2);
  // ── 6 牌（45–53.3）：只剩铺底和零星的音，翻牌时一个高音
  pad.triggerAttackRelease(['Eb3', 'Bb3', 'D4'], bar(2.4), 45.0, 0.45);
  pad.triggerAttackRelease(['C3', 'G3', 'D4'], bar(1.6), 45.0 + bar(2.4), 0.4);
  P('Eb2', 45.15, 4, 0.24);
  motif(47.45, ['G4', 'Bb4', 'A4'], 0.26);
  P(['D6', 'A5'], T.flip, 4, 0.22);
  P('C2', T.flip, 4, 0.24);
  // ── 7 测试（53.3–63.3）：抽空。问题再问一次，最后落到降 E
  motif(53.6, Q, 0.3, b(1.15));
  P('F2', 55.9, 4, 0.2);
  ANS.forEach((n, i) => P(n, T.result - b(1.2) * (2 - i), i === 2 ? 6 : 2.6, i === 2 ? 0.42 : 0.3));
  P(['Eb2', 'Bb2', 'G3'], T.result, 6.5, 0.34);
}
