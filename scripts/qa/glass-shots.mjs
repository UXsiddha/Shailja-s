// node shots.mjs out W H mobile(0/1) rm(0/1) "y1,y2,..."  (y in viewport heights, or #id)
import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [,, out, W, H, mobile, rm, ys = '0', path = '/'] = process.argv;
const port = 9500 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=metal', '--hide-scrollbars', `--user-data-dir=/tmp/cdp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws;
for (let i = 0; i < 50; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(d.params.exceptionDetails).slice(0, 400));
  if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logs.push(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') logs.push('LOG ' + d.params.entry.text); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
await send('Runtime.enable'); await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: +mobile ? 2 : 1, mobile: !!+mobile });
if (+rm) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.navigate', { url: 'http://localhost:5173' + path }); await sleep(+process.env.WAIT || 5200);
let k = 0;
for (const y of ys.split(',')) {
  if (y.startsWith('#')) await ev(`document.querySelector('${y}').scrollIntoView()`);
  else await ev(`scrollTo(0, innerHeight * ${y})`);
  await sleep(+rm ? 900 : 3800);
  const { data } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}-${k++}.png`, Buffer.from(data, 'base64'));
}
console.log(logs.join('\n') || 'no console errors');
ch.kill(); process.exit(0);
