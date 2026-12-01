// 出样帧：在 video/ 目录起 python3 -m http.server 8770，再在本目录 node shoot.mjs 1,2,3
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const ids = (process.argv[2] || 'A,B,C,D,E,F').split(',').map(String);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const s of ids) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log(s, 'ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(s, 'console:', m.text()); });
  await p.goto(`http://127.0.0.1:8770/styles3/index.html?s=${s}`); await p.waitForFunction('window.READY', null, { timeout: 120000 });
  await p.locator('#c').screenshot({ path: `frames/${s}.png` }); console.log('ok', s); await p.close();
}
await b.close();
