import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
for (const f of (process.argv[2] || '1,2,3').split(',')) {
  const t = Date.now();
  await p.goto(`http://127.0.0.1:8765/index.html?f=${f}`); await p.waitForFunction('window.READY', null, { timeout: 300000 });
  await p.locator('#out').screenshot({ path: `frames/f${f}.png` }); console.log('frame', f, Date.now() - t, 'ms');
}
await b.close();
