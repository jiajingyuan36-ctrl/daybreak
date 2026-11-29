// 40 秒版 · 口播稿（唯一来源）。按外部剪辑意见重写：现实段只拍现实动作，实验段才用信息卡；删掉曲线、投票、关注、下期预告。
// sec：段落；gap：这句之后停多久（秒）；{a:词} = 字幕强调色；| 只是字幕断句，不念。
export const LINES = [
  { sec: 'wait', gap: 0.5, text: '你在等他回消息。' },
  { sec: 'wait', gap: 0.9, text: '手机一亮。' },
  { sec: 'wait', gap: 0.7, text: '外卖到了。' },
  { sec: 'again', gap: 0.7, text: '刚放下，怎么又想看一眼？' },
  { sec: 'exp', gap: 0.2, text: '有个实验，让人猜石头下面有没有蛇。' },
  { sec: 'exp', gap: 0.5, text: '每次出现蛇，手背就会被电一下。' },
  { sec: 'choice', gap: 0.9, text: '几乎猜得到，和怎么猜都像一半一半，哪种更紧张？' },
  { sec: 'choice', gap: 0.6, text: '研究者发现，越{a:拿不准}结果，人往往越紧张。' },
  { sec: 'bridge', gap: 0.3, text: '等一句重要的回复，可能也有点像这样。' },
  { sec: 'bridge', gap: 0.2, text: '你知道再看一眼，他也不会回得更快。' },
  { sec: 'bridge', gap: 0.7, text: '可你还是想{a:早点知道}。' },
  { sec: 'meal', gap: 0.3, text: '下次可以试试，把下一眼留到饭后。' },
  { sec: 'meal', gap: 2.2, text: '外卖都到了，先吃吧。' },
];
export const VOICE = 'Chinese (Mandarin)_Reliable_Executive';
