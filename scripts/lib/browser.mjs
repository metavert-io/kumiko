// A headless Chrome of one's own, driven over a pipe: for looking at the page and for trying it. It waits its turn (one at a time on a
// machine, since each keeps the GPU busy), uses a new profile, and stops only itself.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function browser({ width, height, limit = 40 }) {
  const lock = join(tmpdir(), 'kumiko-look.lock'), gone = p => { try { rmSync(p, { recursive: true, force: true }); } catch { /* gone, or still held */ } }; let mine = false;
  for (let k = 0; k < 600 && !mine; k++) { try { mkdirSync(lock); mine = true; } catch { try { if (Date.now() - statSync(lock).mtimeMs > 120000) gone(lock); } catch { /* let go just now */ } await sleep(200); } }
  if (!mine) throw new Error('another look has had the GPU for two minutes: try again later');
  process.on('exit', () => gone(lock));
  const profile = mkdtempSync(join(tmpdir(), 'kumiko-look-')), chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-extensions', '--enable-unsafe-webgpu', '--use-angle=metal', `--window-size=${width},${height}`, '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let id = 0, rest = ''; const waiting = new Map(), heard = [];
  chrome.stdio[4].on('data', d => { rest += d; let k; while ((k = rest.indexOf('\0')) >= 0) { const m = JSON.parse(rest.slice(0, k)); rest = rest.slice(k + 1); if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } else heard.forEach(f => f(m)); } });
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const n = ++id; waiting.set(n, m => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result))); chrome.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId }) + '\0'); });
  const close = async (code = 0) => { clearTimeout(timer); chrome.kill(); await sleep(300); gone(profile); if (code === null) gone(lock); else process.exit(code); }; // (null: and goes on without it)
  const timer = setTimeout(() => { console.log(`stopped: more than ${limit} s`); close(2); }, limit * 1000);

  // a tab at an address: { run(js), errors, send }, once the page says it is ready
  async function tab(url, { dpr = 1, touch = false } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true }), errors = [];
    heard.push(m => { if (m.sessionId !== s) return; const p = m.params; if (m.method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'warning')) errors.push(`${p.type}: ${p.args.map(a => a.value ?? a.description ?? '').join(' ')}`); });
    const to = (method, params) => send(method, params, s), run = async js => { const r = await to('Runtime.evaluate', { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    await to('Runtime.enable'); await to('Page.enable'); await to('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: touch }); if (touch) await to('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await to('Page.navigate', { url }); for (let k = 0; k < 200; k++) { const v = await run('return globalThis.__daedalaReady;').catch(() => null); if (v === true) break; if (v?.error) throw new Error(v.error); await sleep(100); }
    return { run, errors, send: to, close: () => send('Target.closeTarget', { targetId }) };
  }
  return { send, tab, close };
}
