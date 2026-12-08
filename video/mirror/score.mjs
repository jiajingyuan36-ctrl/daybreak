// score.mjs（layer 模式）— 读入 score.tone.js 渲好的钢琴，再叠上跟画面事件对齐的音效，一起做母带。
// 音效只给有信息的动作：打字、发送、划线、金色落定、那一刀、翻牌、结果出来。材质：纸、笔、木头、玻璃。
import { fileURLToPath } from 'node:url';
import { DUR, BPM, CUES, T } from './timeline.js';
export { DUR };
const TONE = fileURLToPath(new URL('./audio/tone.wav', import.meta.url));

export default function score(S) {
  S.tempo(BPM);
  S.space({ room: 0.8, damp: 0.45 });
  S.bus('tone', { gain: 1 }).add(S.load(TONE), 0);
  const sfx = S.bus('sfx', { gain: 0.55, reverb: 0.12 });
  const room = S.bus('room', { gain: 0.22, highpass: 200 });
  room.add(S.ambience(DUR, { kind: 'room', amount: 0.5 }), 0);

  // 笔划过纸：带通噪声，短
  const scratch = (seed) => S.mul(S.bandpass(S.noise(0.14, seed), 3800, 1.2), S.expEnv(Math.round(0.14 * S.SR), 0.05, 0.001));
  let n = 0;
  for (const c of CUES) {
    const pan = Math.sin(c.t * 5.3) * 0.35;
    if (c.sfx === 'key') sfx.add(S.click({ tone: 0.9 + 0.2 * Math.sin(c.t * 13) }), c.t, { gain: 0.32, pan });
    if (c.sfx === 'send') { sfx.add(S.pop('G4'), c.t, { gain: 0.5 }); sfx.add(S.swipe(0.45), c.t + 0.02, { gain: 0.35 }); }
    if (c.sfx === 'strike') sfx.add(scratch(++n), c.t, { gain: 0.42, pan: (n % 2 ? -1 : 1) * 0.3 });
    if (c.sfx === 'settle') sfx.add(S.bell('Eb6', 2.5, { ratio: 3.5, index: 2 }), c.t, { gain: 0.16 });
    if (c.sfx === 'slash') {
      sfx.add(S.whoosh(0.35, { peak: 0.85 }), c.t - 0.35 * 0.85, { gain: 0.75 });
      sfx.add(S.boom({ size: 1.2 }), c.t, { gain: 0.55 });
      S.duck(c.t, 0.6);
    }
    if (c.sfx === 'flip') sfx.add(S.swipe(0.4), c.t - 0.2, { gain: 0.45 });
    if (c.sfx === 'result') sfx.add(S.pop('Eb5'), c.t, { gain: 0.3 });
  }
  // 牌落进手里、点子一块块掉下去：木头轻响
  for (let i = 0; i < 6; i++) sfx.add(S.rim({ tone: 0.8 + i * 0.05 }), T.slash + 0.45 + i * 0.11, { gain: 0.16, pan: (i % 3 - 1) * 0.4 });
}
