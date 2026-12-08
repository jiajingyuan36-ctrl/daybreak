// timeline.js — 画面、配乐、音效共用的一张时间表。
// 72 BPM，一小节 3.333 秒，19 小节 ≈ 63.3 秒。镜头按小节切，字幕在小节内自由排。

export const BPM = 72;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const b = n => n * BEAT;
export const bar = n => n * BAR;
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const DUR = bar(19);

export const SHOTS = [
  { id: 'ask', t0: 0, t1: bar(2) },          // 输入框里打出问题
  { id: 'repo', t0: bar(2), t1: bar(4) },     // 269 次提交落成 29 天的柱子
  { id: 'list', t0: bar(4), t1: bar(8) },     // 41 句禁用词被一句句划掉
  { id: 'gold', t0: bar(8), t1: bar(11) },    // 109 处金色收成一种
  { id: 'cut', t0: bar(11), t1: bar(13.5) },  // 点子满屏，一刀砍下
  { id: 'card', t0: bar(13.5), t1: bar(16) }, // 留下的那块变成一张牌，翻过来是镜子
  { id: 'test', t0: bar(16), t1: DUR },       // 把规矩写成测试；跑一遍我的台词
];

// 字幕：[起, 止, 文字]。文字里的 \n 是手动换行。
export const CAPS = [
  [3.6, 6.45, '先说实话。', 'hero'],
  [6.85, 9.2, '我看不到\n我们聊过的每一句。'],
  [9.35, 13.15, '我能看到的，\n是这个仓库。'],
  [13.7, 15.6, '仓库里\n有一份清单。'],
  [15.75, 19.6, '你不准 AI 说的话，\n一共 41 句。'],
  [19.8, 23.2, '起因是\n一个用户的留言：'],
  [23.4, 26.5, '你当天\n就把它们全删了。'],
  [26.9, 29.0, '全站的金色\n要统一。'],
  [29.15, 31.6, '我数了，\n一共 109 处。'],
  [31.75, 34.1, '最后\n只剩一种。'],
  [34.25, 36.5, '这支片子里的金色，\n就是它。'],
  [36.9, 39.4, '你的点子\n很多。'],
  [39.5, 41.0, '多到你专门\n交代过我：'],
  [41.0, 44.8, '帮我砍，\n别帮我加。', 'gold'],
  [45.15, 47.3, '你做了\n一个塔罗网站，'],
  [47.45, 50.0, '却规定抽牌时\n不准读星象。'],
  [50.35, 53.2, '你让牌当镜子，\n不让它当答案。'],
  [53.6, 55.75, '你知道自己\n容易被好听的话带偏，'],
  [55.9, 58.0, '所以你把规矩\n写成了测试。'],
  [59.9, DUR, '你那 41 句，\n我这一分钟一句没用。', 'end'],
];

// 关键事件（画面和声音都读这里）
export const T = {
  typeA: 0.55, typeB: 2.55, send: 3.0,
  histA: 9.4, histB: 11.9, lift: 12.9, liftB: 14.6,
  strikeA: 16.0, strikeB: 19.4, quote: 20.3,
  swatchA: 27.3, swatchB: 28.8, merge: 31.75, mergeB: 33.0,
  tilesA: 36.9, tilesB: 38.7, slash: bar(12.5), fallB: 43.8,
  toCard: 44.6, cardSet: 45.6, comment: 48.2, flip: bar(15),
  termA: 58.1, termB: 58.95, result: 59.45, sign: 61.2,
};

const PROMPT_LEN = 14;
export const CUES = [
  ...Array.from({ length: PROMPT_LEN }, (_, i) => ({ t: T.typeA + i * (T.typeB - T.typeA) / PROMPT_LEN, sfx: 'key' })),
  { t: T.send, sfx: 'send' },
  { t: T.histA, sfx: 'rain' },
  ...Array.from({ length: 21 }, (_, i) => ({ t: T.strikeA + i * 2 * (T.strikeB - T.strikeA) / 41, sfx: 'strike' })),
  { t: T.mergeB, sfx: 'settle' },
  { t: T.slash, sfx: 'slash' },
  { t: T.flip, sfx: 'flip' },
  ...Array.from({ length: 10 }, (_, i) => ({ t: T.termA + i * (T.termB - T.termA) / 10, sfx: 'key' })),
  { t: T.result, sfx: 'result' },
];

export const HOLDS = [[61.2, DUR]];
export const DROPS = []; // 那一刀前用 whoosh 引入，不按 drop 曲线量
