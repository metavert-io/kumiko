// Pictures of any moment, as fine as you like, from the page itself (macOS, Chrome).
//   node scripts/still.mjs OUT.jpg SECONDS [WIDTH HEIGHT PATHS TURN LEAD WALK] [, OUT.jpg SECONDS ...]
//   node scripts/still.mjs pace [SECONDS]      how long each piece's frames take on this machine
import { createServer } from 'vite'; import sharp from 'sharp'; import { fileURLToPath } from 'node:url'; import { browser, sleep } from './lib/browser.mjs'; import { PARTS } from '../web/src/tour.js';
const args = process.argv.slice(2), web = fileURLToPath(new URL('../web/', import.meta.url)), server = await createServer({ root: web, configFile: web + 'vite.config.js', server: { port: 0, strictPort: false }, logLevel: 'error' }); await server.listen();
const url = `http://127.0.0.1:${server.httpServer.address().port}/`, B = await browser({ width: 1600, height: 900, limit: 280 }); let code = 0;
try {
  const pace = args[0] === 'pace', tab = await B.tab(url + (pace ? '' : '?t=0'));
  if (pace) for (const p of PARTS) { await tab.run(`pace.length = 0; goTo(${p.from + (p.at ? 3 : 38)}); return 1;`); await sleep(+(args[1] ?? 4) * 1000); console.log(p.name, await tab.run("const q = pace.slice(20), m = q.map(x => x[2]).sort((a, b) => a - b); return JSON.stringify({ frames: q.length, middle: m[m.length >> 1], slowest20th: m[Math.floor(m.length * .95)], lines: q.at(-1)?.[1] });")); }
  else for (const one of args.join(' ').split(' , ')) { const [out, t, w = 1280, h = 720, n = 64, turn = 0, lead = 0, walk = 0] = one.split(' '), raw = Buffer.from(await tab.run(`return shoot(${[t, w, h, n, turn, lead, walk]});`), 'base64'); await sharp(raw, { raw: { width: +w, height: +h, channels: 4 } }).removeAlpha().jpeg({ quality: 88, mozjpeg: true }).toFile(out); console.log(out); }
  if (tab.errors.length) { console.log('the page said:', tab.errors.slice(0, 5).join('\n')); code = 1; }
} catch (e) { console.log('FAILED', String(e).slice(0, 2500)); code = 1; }
await server.close(); await B.close(code);
