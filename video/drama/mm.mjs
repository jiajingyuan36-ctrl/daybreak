// MiniMax 生图 / 生视频小工具（写实短剧测试用）。Key 由环境代理注入，这里不读也不打印密钥。
// 运行：NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node mm.mjs <模式> …
//   img  <人脸参考.jpg> <提示词.txt> <输出.jpg>            image-01 + 人物参考，竖版 9:16
//   i2v  <首帧.jpg> <提示词.txt> <输出.mp4> [模型]          图生视频（默认 MiniMax-Hailuo-2.3，768P，6 秒）
//   s2v  <人脸参考.jpg> <提示词.txt> <输出.mp4>             S2V-01 人物参考视频
import { readFileSync, writeFileSync } from 'node:fs';
const API = 'https://api.minimaxi.com/v1', H = { Authorization: 'Bearer proxy-injected', 'Content-Type': 'application/json' };
const [mode, a, b, out, model] = process.argv.slice(2);
const data = f => 'data:image/jpeg;base64,' + readFileSync(f).toString('base64');
const prompt = readFileSync(b, 'utf8').trim();
const post = (p, body) => fetch(API + p, { method: 'POST', headers: H, body: JSON.stringify(body) }).then(x => x.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));

if (mode === 'img') {
  const r = await post('/image_generation', { model: 'image-01', prompt, aspect_ratio: '9:16', n: 1, response_format: 'base64', subject_reference: [{ type: 'character', image_file: data(a) }] });
  if (r.base_resp?.status_code !== 0) { console.error('生图失败', JSON.stringify(r.base_resp)); process.exit(1); }
  writeFileSync(out, Buffer.from(r.data.image_base64[0], 'base64')); console.log('saved', out); process.exit(0);
}
const body = mode === 's2v'
  ? { model: 'S2V-01', prompt, subject_reference: [{ type: 'character', image: [data(a)] }], prompt_optimizer: false }
  : { model: model || 'MiniMax-Hailuo-2.3', prompt, first_frame_image: data(a), duration: 6, resolution: '768P', prompt_optimizer: false };
const r = await post('/video_generation', body);
if (!r.task_id) { console.error('提交失败', JSON.stringify(r.base_resp)); process.exit(1); }
console.log('task', r.task_id);
for (let i = 0; i < 120; i++) {
  await sleep(10000);
  const q = await fetch(`${API}/query/video_generation?task_id=${r.task_id}`, { headers: H }).then(x => x.json());
  if (q.status === 'Success') {
    const f = await fetch(`${API}/files/retrieve?file_id=${q.file_id}`, { headers: H }).then(x => x.json());
    writeFileSync(out, Buffer.from(await (await fetch(f.file.download_url)).arrayBuffer()));
    console.log('saved', out, q.video_width + 'x' + q.video_height); process.exit(0);
  }
  if (q.status === 'Fail') { console.error('生成失败', JSON.stringify(q.base_resp)); process.exit(1); }
}
console.error('超时'); process.exit(1);
