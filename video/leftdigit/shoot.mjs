// 抽帧检查：node shoot.mjs 0,1,2.1 [dpr]
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const ts = (process.argv[2] || '0').split(',').map(Number), dpr = +(process.argv[3] || 1);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: dpr });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
await p.goto('http://127.0.0.1:8766/index.html?w=1080&h=1920&render=1'); await p.waitForFunction('window.READY', null, { timeout: 300000 });
for (const t of ts) { const s = Date.now(); await p.evaluate(t => window.render(t), t); await p.locator('#c').screenshot({ path: `qa/t${t.toFixed(2)}.png` }); console.log(t, Date.now() - s, 'ms'); }
await b.close();
