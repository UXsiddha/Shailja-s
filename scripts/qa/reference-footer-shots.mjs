import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [,, url, out, W = 1440, H = 900] = process.argv;
const port = 9600 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=metal', '--hide-scrollbars', `--user-data-dir=/tmp/cdp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws;
for (let i = 0; i < 50; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url }); await sleep(7000);
const total = await ev('document.documentElement.scrollHeight');
console.log('height', total);
// step down to the bottom (lets lazy/scroll effects run), then shoot the last few screens
for (let y = 0; y < total; y += 600) { await ev(`scrollTo(0, ${y})`); await sleep(250); }
await ev(`scrollTo(0, ${total})`); await sleep(2500);
for (const k of [0, 1, 2]) {
  await ev(`scrollTo(0, ${total} - innerHeight * ${k + 1})`); await sleep(1800);
  const { data } = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${out}-${k}.png`, Buffer.from(data, 'base64'));
}
// what makes the footer: elements near the bottom and their backgrounds
console.log(await ev(`JSON.stringify([...document.querySelectorAll('footer, footer *, canvas, video, [class*=cloud], [id*=cloud]')].slice(0,40).map(e=>{const c=getComputedStyle(e);return [e.tagName,e.id,(e.className+'').slice(0,60),(c.backgroundImage||'').slice(0,120), e.tagName==='IMG'?e.src:'', e.tagName==='VIDEO'?e.currentSrc:'']}))`));
ch.kill(); process.exit(0);
