// 消息发出去以后，为什么忍不住反复看手机 · 口播稿（唯一来源）。改稿只改这里，再跑 node scripts/tts.mjs。
// sec：段落；gap：这句之后停多久（秒）；{a:词} = 字幕里用强调色；| 只是字幕断句，不念。
// 第 0 秒的手机震动是音效，不念。
export const LINES = [
  { sec: 'hook', gap: 0.15, text: '你立刻把手机翻过来。' },
  { sec: 'hook', gap: 0.35, text: '不是他。' },
  { sec: 'hook', gap: 0.2, text: '你发出去的那条，还是{a:没回}。' },
  { sec: 'hook', gap: 0.6, text: '再扣回去。十秒以后，又翻过来看一眼。' },
  { sec: 'exp', gap: 0.2, text: '2016年，伦敦大学学院做过一个实验。' },
  { sec: 'exp', gap: 0.2, text: '让45个人一轮轮猜：石头底下有没有蛇。' },
  { sec: 'exp', gap: 0.2, text: '有蛇，手背就挨一下电。' },
  { sec: 'exp', gap: 0.5, text: '蛇出现的概率，还会时不时偷偷变。' },
  { sec: 'result', gap: 0.3, text: '结果，大家最紧张的时候，落在{a:完全猜不准}的那几轮。' },
  { sec: 'result', gap: 0.7, text: '压力跟着「猜不准」走，不跟着「疼」走。' },
  { sec: 'you', gap: 0.25, text: '你发出去的那条消息，就是那块石头。' },
  { sec: 'you', gap: 0.3, text: '最难熬的是现在：可能回，可能不回。' },
  { sec: 'you', gap: 0.6, text: '所以你一遍遍翻手机，其实是想早一秒|结束这个「{a:猜不准}」。' },
  { sec: 'tip', gap: 0.6, text: '下次发完消息，可以给自己定个时间，比如二十分钟以后再看。' },
  { sec: 'ask', gap: 0.2, text: '评论区说说，你发完消息一般多久看一次？' },
  { sec: 'ask', gap: 0.6, text: 'A，一分钟。B，五分钟。C，直接关机。' },
  { sec: 'end', gap: 0.2, text: '我是Leo，每期讲一个你天天经历、|但说不清为什么的瞬间。' },
  { sec: 'end', gap: 2.0, text: '下期讲：为什么储值卡一办，你就停不下来。' },
];
export const VOICE = 'Chinese (Mandarin)_Reliable_Executive';
