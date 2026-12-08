// 按片中用到的字，从 Google Fonts 抽子集（OFL）。改了文案重跑：node fonts/fetch.mjs
import fs from 'node:fs';
const text = fs.readFileSync(new URL('./chars.txt', import.meta.url), 'utf8') + ' ，。：？、()>[]_./-·';
const want = [['Noto Serif SC', 900, 'serif-900'], ['Noto Serif SC', 600, 'serif-600'], ['Noto Sans SC', 400, 'sans-400'], ['JetBrains Mono', 400, 'mono-400']];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
for (const [fam, w, out] of want) {
  const u = `https://fonts.googleapis.com/css2?family=${fam.replace(/ /g, '+')}:wght@${w}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(u, { headers: { 'User-Agent': UA } })).text();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
  if (!urls.length) throw new Error(fam + ': ' + css.slice(0, 200));
  const buf = Buffer.from(await (await fetch(urls[0])).arrayBuffer());
  fs.writeFileSync(new URL(`./${out}.woff2`, import.meta.url), buf);
  console.log(out, urls.length, buf.length);
}
