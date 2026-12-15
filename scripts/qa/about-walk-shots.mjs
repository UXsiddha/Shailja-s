// timed shots of /about from the moment it opens; env DARK=1, RM=1, MOBILE=1; logs console errors
import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [,, out, W = 1440, H = 900, steps = '0.3,1,2,4,8'] = process.argv;
const mobile = !!process.env.MOBILE;
const port = 9600 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=metal', '--hide-scrollbars', `--user-data-dir=/tmp/cdp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws;
for (let i = 0; i < 50; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map(); const errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) errs.push(d.params.args.map(a => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result?.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: mobile ? 2 : 1, mobile });
if (process.env.RM) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
const dark = process.env.DARK ? 'true' : 'false';
await send('Page.addScriptToEvaluateOnNewDocument', { source: `sessionStorage.setItem('ss-boarded','1'); localStorage.setItem('ss-theme-override', JSON.stringify({dark:${dark}, until: Date.now()+864e5}))` });
await send('Page.navigate', { url: process.env.URL || 'http://localhost:5173/about' });
await sleep(3000); await ev(`document.querySelector(".qenter__quiet")?.click()`); await sleep(800); const H0 = await ev("document.documentElement.scrollHeight"); for (const f of [0.6, 0.72, 0.8]) { await ev(`scrollTo(0, ${H0} * ${f})`); await sleep(2200); const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 75 }); writeFileSync(`${out}-s${f}.jpg`, Buffer.from(data, "base64")); } const t0 = Date.now();
for (const t of steps.split(',').map(Number)) {
  while (Date.now() - t0 < t * 1000) await sleep(30);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); writeFileSync(`${out}-t${t}.jpg`, Buffer.from(data, 'base64'));
}
console.log('info', await ev(`JSON.stringify({pts: document.querySelector('.field')?.dataset.points, towers: document.querySelector('.field')?.dataset.towers, h: document.documentElement.scrollHeight})`));
console.log('errors', JSON.stringify(errs.slice(0, 8)));
ch.kill(); process.exit(0);
