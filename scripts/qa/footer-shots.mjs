import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [,, out, W, H, mobile, url = 'http://localhost:5173/'] = process.argv;
const port = 9500 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=metal', '--hide-scrollbars', `--user-data-dir=/tmp/cdp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws;
for (let i = 0; i < 50; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result?.value;
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile });
await send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('ss-boarded','1'); localStorage.setItem('ss-music','off'); localStorage.setItem('ss-theme-override', JSON.stringify({dark:false, until: Date.now()+864e5}))" });
await send('Page.navigate', { url }); await sleep(5000);
await ev(`document.querySelector('.qenter__quiet')?.click()`); await sleep(500);
const total = await ev('document.documentElement.scrollHeight');
for (let y = Math.max(0, total - 4000); y <= total; y += 500) { await ev(`scrollTo(0, ${y})`); await sleep(200); }
await sleep(2500);
for (const k of [0, 1]) { await ev(`scrollTo(0, ${total} - innerHeight * ${k + 1})`); await sleep(1800); const { data } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}-${k}.png`, Buffer.from(data, 'base64')); }
ch.kill(); process.exit(0);
