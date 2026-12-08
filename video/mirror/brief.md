# 在我眼里的你（63 秒，竖屏）

Leo 的要求（2026-12-08）：做一条「在你视角里的我是个什么样的人」的视频，时长、画面、声音、配乐、音效都由我定，技术自由，不谈他的现实生活，1 分钟左右。
因为全部交给我决定，motion-showreel 流程里的需求确认、风格帧确认、预览确认都跳过了，按 Leo 的说法自己拿主意。

## Reel Read
- format：排版叙事短片（无口播，字幕即台词）
- benchmark：参考 Leo 发来的「AI 眼中的我」那类黑底字幕片，学「一句一屏、有一个反转结尾」；不学它的粒子大字和配乐
- structure：候选 ①读聊天记录的数据回顾 ②一面镜子从看不清到看清 ③我拿着证据一条条说。选 ③，因为我看不到全部聊天，只能看仓库，诚实交代这一点本身就是开头
- style：沿用晨启网站的「夜空版画」：墨黑底、象牙白字、唯一的金色 #C5A56E、星形分隔线、双线框牌背
- takeaway：你把规矩写成了测试，这支片子也过了你的测试
- hook：输入框里打出「在你眼里，我是个什么样的人？」，发送，回答第一句「先说实话。」
- signature：31.75 秒 109 个金色方块收成一个 #C5A56E；41.67 秒一刀砍下，只留「每日塔罗」，变成一张牌，翻过来是镜子
- sound：坂本龙一 async 式独奏钢琴（Salamander），降 E 利底亚；动机「降B–D–A」停在 #4 上一直不解决，最后「[]」出来时才落到降 E。音效只有纸、笔、木头。
- forbidden：AI 套话（server/tone.mjs 的 41 条）、不是…而是、破折号、排比、紫蓝发光、居中大字齐淡入

## 屏幕上每条事实的出处
| 画面 | 出处 |
|---|---|
| 269 次提交 · 29 天、每天的柱子 | `git log --all`（2026-11-01 到 12-02，有提交的日子 29 天） |
| 41 句禁用词（原样） | `server/tone.mjs` 的 `CLICHES` |
| 用户留言「太多 AI 跟我说过别慌了」、2026.11.11、当天删掉 | `server/tone.mjs` 顶部注释；同日提交「去掉解读里的 AI 味」 |
| 2026.11.13 金色统一、109 处、#C5A56E | 提交 3c1c279 的说明；方块的颜色取自该提交删掉的真实色值（109 处，十几种写法，循环着色） |
| 18 块点子 | 仓库里真做过的页面、功能和视频 |
| 「同一时刻同城的人，抽到的牌必须互不相干」 | CLAUDE.md 对 src/lib/dipper-draw.ts 的规定 |
| ✓ 文案字数 / 禁用词 / 重复句 / 旧记录兼容 | CLAUDE.md 对 tests/plain.test.ts 的说明 |
| `cliches(我的台词)` → `[]` | 真跑过：全部 21 句台词（含开头问题）拼起来交给 tone.mjs 的 `cliches()`，返回空数组 |
| 「帮我砍，别帮我加」 | Leo 给我的偏好设置原话 |

这是我的看法，不是事实的部分：「你知道自己容易被好听的话带偏」「你让牌当镜子，不让它当答案」。

## 重建
```
S=~/garden/garden-skills/skills/motion-showreel/scripts
node $S/audio.mjs build score.tone.js --raw --out audio/tone.wav
node $S/audio.mjs build score.mjs --out audio/music.wav --lufs -14
ffmpeg -i audio/music.wav -af "aresample=192000,alimiter=limit=0.6:level=false:attack=1:release=60,aresample=48000" -c:a pcm_s24le audio/final.wav
AUDIO=file AUDIO_FILE=audio/final.wav sh build.sh
# render.mjs 自带的混流会把真峰值抬到 0 dBTP，交付版重新混流：
ffmpeg -i out/final.mp4 -i audio/final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -af apad -t 63.3333333 out/remux.mp4
```
字体按 `fonts/chars.txt` 抽子集：`node fonts/fetch.mjs`。

## 素材与授权
- 字体：Noto Serif SC、Noto Sans SC、JetBrains Mono（OFL，Google Fonts 子集）
- 钢琴：Salamander Grand Piano V3，Alexander Holm，CC BY 3.0（发布时需署名）
- 其余画面、音效全部代码生成

## 验收
技术检查 9/9 PASS（1080×1920、30fps、63.33 秒、1900 帧、无黑帧、-15.1 LUFS、真峰值 -4 dBTP）；确定性检查通过。
没有另开 agent 独立审片（这期不是 mg-styles 心理号流程），自审记录：砍下去后方块下落原来太慢、互相叠成一团，已加快；镜子推近时透明度被重置成 1 导致最后一帧突然消失，已修。
