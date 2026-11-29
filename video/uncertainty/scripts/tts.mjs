// 逐句配音 + 时间轴：NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node scripts/tts.mjs
// 输出 audio/vo/NN.mp3、audio/voice.wav（整条口播，句间按 gap 留白）、narration.json（每句起止时间）。
// Key 由环境的网络代理注入，这里只放占位符，不读也不打印密钥。
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LINES, VOICE } from '../script.mjs';
const SPEED = 1.05, LEAD = 0.7;   // 片头先留 0.7 秒：第 0 帧手机震动（音效），然后才开口
mkdirSync('audio/vo', { recursive: true });
const plain = s => s.replace(/\{a:([^}]*)\}/g, '$1').replace(/\|/g, '');
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
const out = []; let t = LEAD;
for (const [i, l] of LINES.entries()) {
  const f = `audio/vo/${String(i).padStart(2, '0')}.mp3`;
  if (!existsSync(f)) {
    let r;
    for (let k = 0; k < 8; k++) {
    r = await fetch('https://api.minimaxi.com/v1/t2a_v2', { method: 'POST', headers: { Authorization: 'Bearer proxy-injected', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'speech-2.8-hd', text: plain(l.text), stream: false, voice_setting: { voice_id: VOICE, speed: SPEED }, audio_setting: { format: 'mp3', sample_rate: 44100, channel: 1 } }) }).then(x => x.json());
      if (r.base_resp?.status_code !== 1002) break;            // 1002 = 每分钟请求数超限，等一会儿再试
      await new Promise(z => setTimeout(z, 15000));
    }
    if (r.base_resp?.status_code !== 0) { console.error(i, JSON.stringify(r.base_resp)); process.exit(1); }
    writeFileSync(f, Buffer.from(r.data.audio, 'hex'));
  }
  const d = dur(f);
  out.push({ i, sec: l.sec, text: l.text, t0: +t.toFixed(3), t1: +(t + d).toFixed(3), file: f });
  t += d + l.gap;
  console.log(i, d.toFixed(2), plain(l.text));
}
const DUR = Math.ceil(t * 10) / 10;
writeFileSync('narration.json', JSON.stringify({ DUR, lines: out }, null, 1));
writeFileSync('vo.js', '// 由 scripts/tts.mjs 生成的口播时间轴（秒）。不要手改，改稿后重跑 tts。\nexport const VO = ' + JSON.stringify({ DUR, lines: out }) + ';\n');
// 拼成一条：每句放到自己的起点
const args = ['-v', 'error', '-y', '-f', 'lavfi', '-t', String(DUR), '-i', 'anullsrc=r=44100:cl=mono'];
out.forEach(o => args.push('-i', o.file));
const fc = out.map((o, k) => `[${k + 1}]adelay=${Math.round(o.t0 * 1000)}[d${k}]`).join(';') + ';[0]' + out.map((_, k) => `[d${k}]`).join('') + `amix=inputs=${out.length + 1}:normalize=0[a]`;
execFileSync('ffmpeg', [...args, '-filter_complex', fc, '-map', '[a]', '-ar', '44100', 'audio/voice.wav']);
console.log('总长', DUR, '秒');
