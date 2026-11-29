// 海螺图生视频：node scripts/hailuo.mjs <首帧图> <提示词文件> <输出 mp4> [模型]
// 运行时要走环境代理：NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node scripts/hailuo.mjs …
// Key 由环境的网络代理注入（请求头里的 Bearer 只是占位），这里不读也不打印任何密钥。
import { readFileSync, writeFileSync } from 'node:fs';
const [img, promptFile, out, model = 'MiniMax-Hailuo-2.3'] = process.argv.slice(2);
const API = 'https://api.minimaxi.com/v1';
const H = { Authorization: 'Bearer proxy-injected', 'Content-Type': 'application/json' };
const prompt = readFileSync(promptFile, 'utf8').trim();
const dataUrl = 'data:image/jpeg;base64,' + readFileSync(img).toString('base64');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const r = await fetch(`${API}/video_generation`, { method: 'POST', headers: H, body: JSON.stringify({ model, prompt, first_frame_image: dataUrl, duration: 6, resolution: '768P', prompt_optimizer: false }) }).then(x => x.json());
if (!r.task_id) { console.error('提交失败', JSON.stringify(r.base_resp)); process.exit(1); }
console.log('task', r.task_id);
for (let i = 0; i < 120; i++) {
  await sleep(10000);
  const q = await fetch(`${API}/query/video_generation?task_id=${r.task_id}`, { headers: H }).then(x => x.json());
  console.log(new Date().toISOString().slice(11, 19), q.status);
  if (q.status === 'Success') {
    const f = await fetch(`${API}/files/retrieve?file_id=${q.file_id}`, { headers: H }).then(x => x.json());
    const url = f.file?.download_url; if (!url) { console.error('拿不到下载地址', JSON.stringify(f.base_resp)); process.exit(1); }
    writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
    console.log('saved', out, q.video_width + 'x' + q.video_height); process.exit(0);
  }
  if (q.status === 'Fail') { console.error('生成失败', JSON.stringify(q.base_resp)); process.exit(1); }
}
console.error('超时'); process.exit(1);
