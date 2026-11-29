// 聚光灯效应 · 口播稿（唯一来源）。改稿只改这里，再跑 node scripts/tts.mjs 重新配音、重算时间轴。
// sec：段落，画面按段落切场景。| 只是字幕断句，不念。gap：这句之后停多久（秒）。{a:词} = 字幕里用琥珀色的关键词。
export const LINES = [
  { sec: 'hook', gap: 0.25, text: '衣服上沾了块咖啡渍，你一整节课都没敢把开衫敞开。' },
  { sec: 'hook', gap: 0.2, text: '你总觉得，{a:全教室}都看见了。' },
  { sec: 'hook', gap: 0.5, text: '走路开始不自然，手一直想去挡，心跳一下比一下重。' },
  { sec: 'cut', gap: 0.6, text: '我直接说结论：{a:根本没几个人看见}。' },
  { sec: 'exp', gap: 0.2, text: '这句话有实验撑着。' },
  { sec: 'exp', gap: 0.15, text: '2000年，康奈尔大学的心理学家|让学生穿上一件很丢人的T恤，' },
  { sec: 'exp', gap: 0.15, text: '上面印着一个过气歌手的大头像。' },
  { sec: 'exp', gap: 0.25, text: '然后让他走进一间坐满同学的屋子，待一会儿再出来。' },
  { sec: 'count', gap: 0.35, text: '问他：你猜，有多少人注意到了你衣服上印的是谁？' },
  { sec: 'count', gap: 0.35, text: '他猜，差不多{a:一半}。' },
  { sec: 'count', gap: 0.3, text: '实际上，只有{a:四分之一}左右。' },
  { sec: 'count', gap: 0.6, text: '他高估了整整一倍。' },
  { sec: 'name', gap: 0.2, text: '心理学家给这个现象起了个名字，叫{a:聚光灯效应}。' },
  { sec: 'name', gap: 0.6, text: '你总觉得自己站在舞台中间，有一束光一直追着你。' },
  { sec: 'why', gap: 0.2, text: '为什么会这样？' },
  { sec: 'why', gap: 0.2, text: '因为那块咖啡渍，你从早上就开始盯着它了。' },
  { sec: 'why', gap: 0.2, text: '你对它太熟了，熟到以为别人也一样熟。' },
  { sec: 'why', gap: 0.6, text: '你从自己的感受出发去猜别人，往回收了一点，可{a:远远不够}。' },
  { sec: 'ask', gap: 0.25, text: '我问你一个问题。' },
  { sec: 'ask', gap: 0.4, text: '上个星期，你们班谁说错了话？谁的衣服穿反了？' },
  { sec: 'ask', gap: 0.5, text: '想不起来，对吧。' },
  { sec: 'ask', gap: 0.7, text: '别人记你，也就记到{a:这个程度}。' },
  { sec: 'sig', gap: 0.3, text: '因为屋里每个人，都站在{a:自己的那盏灯}下面。' },
  { sec: 'sig', gap: 0.2, text: '你旁边那个男生，这会儿正担心自己的刘海翘了。' },
  { sec: 'sig', gap: 0.2, text: '前排那个女生刚回错一条消息，脸还红着。' },
  { sec: 'sig', gap: 0.6, text: '大家都忙着照顾自己的那点尴尬，{a:没人有空看你}。' },
  { sec: 'end', gap: 0.3, text: '所以下次你觉得全场都在看你，抬头数一数，' },
  { sec: 'end', gap: 0.6, text: '真正在看你的，有几个。' },
  { sec: 'end', gap: 2.6, text: '你上一次觉得所有人都在看你，是因为什么？' },
];
export const VOICE = 'Chinese (Mandarin)_Reliable_Executive';
export const SOURCES = [
  'Gilovich, T., Medvec, V. H., & Savitsky, K. (2000).',
  'The spotlight effect in social judgment.',
  'Journal of Personality and Social Psychology, 78(2), 211–222.',
];
export const DISCLAIMER = '内容为心理学科普，不构成医疗建议';
