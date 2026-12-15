import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const port = 9600 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, '--use-angle=metal', '--hide-scrollbars', `--user-data-dir=/tmp/cdp-${port}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let ws;
for (let i = 0; i < 50; i++) { try { const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); break; } } catch {} await sleep(200); }
await new Promise(r => ws.onopen = r); let id = 0; const pend = new Map(); const errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push(d.params.args.map(a => a.value ?? a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result?.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
if (process.env.RM) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `sessionStorage.setItem('ss-boarded','1')` });
await send('Page.navigate', { url: 'http://localhost:5173/about' }); await sleep(3000);
await ev(`document.querySelector(".qenter__quiet")?.click()`); await sleep(600);
const H = await ev('document.documentElement.scrollHeight');
if (process.env.RM) { await ev(`document.querySelector('.aboard').scrollIntoView({block:'center'})`); } else { for (let f = 0; f <= 0.6; f += 0.05) { await ev(`scrollTo(0, ${H} * ${f})`); await sleep(250); } }
await sleep(2500);
const center = async sel => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
const move = (x, y, b = 0) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: b, button: b ? 'left' : 'none' });
let [x, y] = await center('.aboard__w:nth-of-type(2)'); for (let i = 0; i < 4; i++) { await move(x + i, y); await sleep(50); } await sleep(700);
console.log('lit:', await ev(`[document.querySelector('.aboard__w.is-lit')?.textContent, document.querySelector('.stk.is-lit')?.className]`));
[x, y] = await center('.stk--note'); await move(x, y);
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
for (let i = 1; i <= 10; i++) { await move(x - i * 20, y + i * 15, 1); await sleep(30); }
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x - 200, y: y + 150, button: 'left', clickCount: 1 }); await sleep(500);
console.log('dragged:', await ev(`document.querySelector('.stk--note').style.translate`), 'scrollY', await ev('scrollY'));
const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 78 }); writeFileSync(`shots/qbi${process.env.RM ? '-rm' : ''}.jpg`, Buffer.from(data, 'base64'));
console.log('errors', JSON.stringify(errs));
ch.kill(); process.exit(0);
