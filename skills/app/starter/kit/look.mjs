// For the checks. Opens a page in a hidden Chrome at phone size, uses it, and takes a picture. Closes everything by itself.
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { page } from './page.mjs';

const wait = ms => new Promise(r => setTimeout(r, ms));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
const chrome = () => [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
// It can stop answering on a busy computer: then it's closed, and the page is opened once more in a new one.
const LIMIT = Number(process.env.LOOK_LIMIT) || 180000, stuck = () => Object.assign(new Error("The hidden browser stopped answering. That's this computer being busy, not the app: close what you can and run the checks once more."), { stuck: true });
const again = async (go, safe) => { try { return await go(); } catch (e) { if (!e.stuck || (!safe && !e.before)) throw e; return await go(); } };
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(s, () => process.exit(1));      // stopped halfway: its browser goes too
let going, nth = 0;
const opened = new Set();      // every one that's running: none is left behind
function open() {
  if (going) return going; let mine; const forget = () => { if (going === mine) going = null; };
  return mine = going = (async () => {
    const exe = chrome(); if (!exe) return null; const home4 = path.join(dir, `chrome${++nth}`);
    const c = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${home4}`, '--no-first-run', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
    let gone = false; const waiting = new Map(), hear = new Map(), out = () => { if (gone) return; gone = true; forget(); opened.delete(end); for (const f of waiting.values()) f(null); waiting.clear(); fs.rm(home4, { recursive: true, force: true, maxRetries: 3 }, () => {}); };
    const end = () => { forget(); c.kill('SIGKILL'); }; opened.add(end); c.on('exit', out); c.on('error', out);
    // a busy computer can take over a minute to open it: that's no fault of the app's
    let at; for (const from = Date.now(); !at && !gone && Date.now() - from < LIMIT;) { await wait(100); try { const got = fs.readFileSync(path.join(home4, 'DevToolsActivePort'), 'utf8').split('\n'); if (got[1]) at = got; } catch {} }
    if (!at || gone) { end(); throw stuck(); }
    const ws = new WebSocket(`ws://127.0.0.1:${at[0]}${at[1]}`); await new Promise((r, no) => { const t = setTimeout(() => { end(); no(stuck()); }, LIMIT); ws.onopen = () => { clearTimeout(t); r(); }; ws.onerror = () => { clearTimeout(t); end(); no(stuck()); }; });
    let n = 0; ws.onclose = end;
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d); waiting.delete(d.id); } else hear.get(d.sessionId)?.(d); };
    return { hear, send: (method, params = {}, sessionId) => new Promise((ok, no) => { if (gone || going !== mine && !opened.has(end)) return no(stuck()); const t = setTimeout(end, LIMIT); waiting.set(++n, d => { clearTimeout(t); !d ? no(stuck()) : d.error ? no(new Error(d.error.message)) : ok(d.result); }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); }) };
  })();
}
const first4 = async () => { try { const b = await open(); return b && { ...b, box: (await b.send('Target.createBrowserContext')).browserContextId }; } catch (e) { throw Object.assign(e, { before: true }); } };      // nothing's been tapped yet, so another go is always safe
process.on('exit', () => { for (const end of opened) end(); });
// A page is ready when everything it asked for has come and it has stopped changing, however slow or busy the computer is.
const counts = `{ const f = window.fetch; window.busy4 = 0; window.did4 = 0; window.fetch = (...a) => { busy4++; did4++; let left = false; const end = () => { if (!left) { left = true; setTimeout(() => busy4--); } }; return f(...a).then(r => { r.clone().arrayBuffer().then(end, end); return r; }, e => { end(); throw e; }); }; }`;
const calm = `(async () => { const from = performance.now(); let was, same = 0; while (same < 3 && performance.now() - from < 15000) { await new Promise(r => setTimeout(r, 25)); const is = document.body?.innerHTML ?? ''; same = document.readyState === 'complete' && !window.busy4 && is === was && (window.did4 || performance.now() - from > 1200) ? same + 1 : 0; was = is; } })()`;
const shots = [];
export const shut = async (ok, own4) => {     // a picture only if part of the page is the app's own
  const b = await Promise.resolve(going).catch(() => null); const mains = shots.filter(x => x.main && x.first).slice(0, 4);
  if (ok && mains.length) console.log('\nWhat people see first, before they scroll:' + mains.map(x => `\n- ${x.who}${x.where === '/' ? '' : ', ' + x.where}: ${x.first}`).join(''));
  if (b && own4) await sheets(b).catch(e => console.log('        (no picture: ' + e.message + ')')); for (const end of opened) end(); };

// The first four different screens, side by side in one small picture, so one look is enough.
async function sheets(b) {
  shots.sort((a, b) => b.main - a.main); const some = shots.filter((x, i) => shots.findIndex(y => y.png === x.png) === i).slice(0, 4); if (!some.length) return;
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => b.send(m, p, sessionId);
  const { frameTree } = await s('Page.getFrameTree'), high = Math.max(...some.map(x => x.tall)) + 34, wide = some.length * 400 + 10;
  await s('Page.setDocumentContent', { frameId: frameTree.frame.id, html: `<body style="margin:0;padding:5px;display:flex;gap:10px;align-items:start;background:#888;font:20px system-ui">${some.map((x, n) => `<div style="width:390px"><b style="display:block;height:24px;color:#fff;overflow:hidden">${n + 1}. ${x.where.replace(/[<&]/g, '')}</b><img src="data:image/png;base64,${x.png}"></div>`).join('')}` });
  await s('Emulation.setDeviceMetricsOverride', { width: wide, height: high, deviceScaleFactor: Math.min(1, 960 / wide, 860 / high), mobile: false }); await wait(300);
  const file = path.join(dir, 'screens.png'); fs.writeFileSync(file, Buffer.from((await s('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  console.log(`\nthe screens, side by side: ${file}`);
}

// The app, answering a browser with the checks' own data.
const serve = answer => http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return page(url, res);
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await answer(new Request(url, { method: req.method, headers: req.headers, ...(req.method === 'GET' ? {} : { body: Buffer.concat(chunks) }) }));
  if (req.method === 'POST' && r.ok) try { pressed.push([url.pathname.slice(4), JSON.parse(Buffer.concat(chunks).toString() || '{}')]); } catch {}
  res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(r.headers.getSetCookie().length ? { 'set-cookie': r.headers.getSetCookie() } : {}) }).end(Buffer.from(await r.arrayBuffer()));
});
export const closed = { text: '' };   // everything on the last page looked at, closed folds too
export const pressed = [];   // what was really sent from a screen, in any check

// Every button and form somebody has right now, on every page and tab, folds too: [['/record/yes', { record, id }], ...]
// Fills in every form whose boxes depend on each other the way a person would, a few ways, and says what it would send.
export const filled = names => `(async () => { const names = ${JSON.stringify(names)}, calm = () => ${calm}, out = [], all = () => [...document.querySelectorAll('form[data-do="/record/add"]')].filter(f => names.includes(JSON.parse(f.dataset.body || '{}').record));
  for (let way = 0; way < 4; way++) for (let i = 0; i < all().length && i < 4; i++) {
    for (let turn = 0; turn < 6; turn++) { let did = false; const f = all()[i]; if (!f) break;
      for (const x of [...f.elements]) { if (!x.name || x.disabled || x.type === 'hidden' || x.type === 'file' || x.done4 === way || (x.touched && x.value !== '' && turn)) continue; const o = x.tagName === 'SELECT' ? [...x.options].filter(o => o.value !== '') : [];
        const v = x.tagName === 'SELECT' ? (way % 2 ? o.at(-1) : o[0])?.value ?? '' : x.type === 'number' ? String([2, 1, 3, 12][way]) : x.type === 'date' ? new Date().toLocaleDateString('en-CA') : x.type === 'time' ? '10:00' : x.type === 'tel' ? '07700900123' : x.type === 'email' ? 'zuzu@example.com' : /^(checkbox|radio)$/.test(x.type) ? '' : 'Zuzu';
        if (x.type === 'checkbox') { if (x.checked === (way < 2)) continue; x.checked = way < 2; } else if (x.type === 'radio') { if (x.checked) continue; x.checked = true; } else { if (x.value === v) continue; x.value = v; } x.done4 = way; did = true; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); await calm(); if (!x.isConnected) break; }
      if (!did) break; }
    const f = all()[i]; if (f) { const b = JSON.parse(f.dataset.body || '{}'); for (const x of f.elements) if (x.name && !x.disabled && (x.type !== 'radio' || x.checked)) b[x.name] = x.type === 'checkbox' ? x.checked : x.type === 'number' ? (x.value === '' ? null : Number(x.value)) : x.value; out.push(['/record/add', b]); }
  } return out; })()`;
export const reach = (...a) => again(() => reached(...a), true);
async function reached(answer, cookie, now, pages, js) {
  const b = await first4(); if (!b) return null;
  const server = serve(answer); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const home = `http://localhost:${server.address().port}`, browserContextId = b.box, out = [];
  try {
    const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true }), s = (m, p) => b.send(m, p, sessionId);
    const ev = async e => (await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.value, wrong = [];
    b.hear.set(sessionId, d => { if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails, at = x.exception?.description?.match(/([\w.]+\.(?:m?js|html)|\/):(\d+):(\d+)/); wrong.push(`${x.exception?.description?.split('\n')[0] ?? x.text}${at ? ` (${at[1]}, line ${at[2]}, letter ${at[3]})` : ''}`); } });
    await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `{ const R = Date, by = ${now} - R.now(); window.Date = class Date extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + by); } static now() { return R.now() + by; } }; }` + counts });
    if (/^sent:/.test(cookie)) await s('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.sent ??= ${JSON.stringify(JSON.stringify(cookie.slice(5).split(',')))} } catch {}` });      // a phone that somebody without a code has sent something from
    else if (cookie) await s('Network.setCookie', { url: home, name: cookie.split('=')[0], value: cookie.slice(cookie.indexOf('=') + 1) }).then(() => s('Page.addScriptToEvaluateOnNewDocument', { source: 'try { sessionStorage.open = 1; localStorage.seen = Date.now() } catch {}' }));
    for (const where of pages) {
      await s('Page.navigate', { url: home + where });
      if (js) { await ev(calm); return await ev(js) || []; }
      out.push(...await ev(`(async () => {
        const all = [], here = ${JSON.stringify(where.split('#')[0])};
        await ${calm};
        const take = tab => document.querySelectorAll('[data-do]').forEach(e => { let b = {}; try { b = JSON.parse(e.dataset.body || '{}'); } catch {} const f = e.tagName === 'FORM';
          if (f) for (const x of e.elements) if (x.name && !x.disabled && (x.type !== 'radio' || x.checked)) b[x.name] = x.type === 'checkbox' ? x.checked : x.type === 'number' ? (x.value === '' ? null : Number(x.value)) : x.value;
          all.push([e.dataset.do, b, f, (f ? e.querySelector('button:not([type])') : e)?.textContent.trim(), here + tab]); });
        const words = () => { for (const e of [document.body.cloneNode(true)]) { e.querySelectorAll('script,style,[data-all]').forEach(x => x.remove()); all.push(['words', e.textContent + ' ' + [...document.querySelectorAll('input,textarea')].map(x => x.value).join(' ')]); const w = document.createTreeWalker(e, 4), l = []; while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentElement.closest('button,select')) l.push(w.currentNode.data.trim()); all.push(['lines', l]); } };
        const rounds = async tab => { const been = new Set(); for (let i = 0; i < 6; i++) { const b = [...document.querySelectorAll('[data-turn]')].find(x => !been.has(x.dataset.turn)); if (!b) break; been.add(b.dataset.turn); b.click(); await ${calm}; take(tab); words(); } if (been.size) { sessionStorage.removeItem('turn'); dispatchEvent(new Event('hashchange')); await ${calm}; } };     // the ones before and after
        const on = location.hash; take(on); words(); await rounds(on); if (${where.includes('#')}) return all;
        for (const t of new Set([...document.querySelectorAll('[data-tab]')].map(x => x.dataset.tab))) if ('#' + t !== on) { location.hash = t; await ${calm}; take('#' + t); words(); await rounds('#' + t); } return all; })()`) || []);
    }
    if (wrong.length) throw new Error(`the page has an error: ${wrong[0]}`);
    return Object.assign(out.filter(x => x[0] !== 'words' && x[0] !== 'lines'), { words: out.filter(x => x[0] === 'words').map(x => x[1]).join(' '), lines: [...new Set(out.filter(x => x[0] === 'lines').flatMap(x => x[1]))] });
  } finally { await b.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); server.closeAllConnections(); server.close(); }
}

export const look = (...a) => again(() => looked(...a), !a[4].some(x => x?.length && String(x)[0] !== '!'));      // with taps in it, a second go could save twice
async function looked(answer, cookie, now, where, all) {
  const main = String(all[0])[0] === '!', who = main ? all[0].slice(1) : '', steps = main ? all.slice(1) : all;      // '!Whoever runs it' marks a main screen
  const b = await first4(); if (!b) { console.log('        (no Chrome or Edge here, so the screens weren\'t opened)'); return null; }
  const server = serve(answer);
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const home = `http://localhost:${server.address().port}`, browserContextId = b.box;
  try {
    const { targetId } = await b.send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => b.send(m, p, sessionId), wrong = [];
    b.hear.set(sessionId, d => {
      if (d.method === 'Page.javascriptDialogOpening') s('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
      if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails, file = u => u?.split('/').pop().split(/[?#]/)[0] || 'index.html';
        const from = [...(x.exception?.description || '').matchAll(/(https?:\/\/[^\s)]*):(\d+):(\d+)/g)].map(([, u, l, c]) => [file(u), l, c]), at = from.find(([f]) => f !== 'kit.js') || from[0] || [file(x.url), x.lineNumber + 1, x.columnNumber + 1];     // where it started, in the app's own page if it can be, not where kit.js passed it on
        wrong.push(`${x.exception?.description?.split('\n')[0] ?? x.text} (${at[0]}, line ${at[1]}, letter ${at[2]})`); }
    });
    await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `{ const R = Date, by = ${now} - R.now(); window.Date = class Date extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + by); } static now() { return R.now() + by; } }; }` + counts });
    await s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    if (/^sent:/.test(cookie)) await s('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.sent ??= ${JSON.stringify(JSON.stringify(cookie.slice(5).split(',')))} } catch {}` });      // a phone that somebody without a code has sent something from
    else if (cookie) await s('Network.setCookie', { url: home, name: cookie.split('=')[0], value: cookie.slice(cookie.indexOf('=') + 1) }).then(() => s('Page.addScriptToEvaluateOnNewDocument', { source: 'try { sessionStorage.open = 1; localStorage.seen = Date.now() } catch {}' }));
    const ev = async e => { const r = await s('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
    const settle = () => ev(calm).catch(() => wait(200).then(() => ev(calm)));      // a tap can open another page
    const fine = () => { if (wrong.length) throw new Error(`the page ${where} has an error: ${wrong[0]}`); };
    await s('Page.navigate', { url: home + where }); await settle(); fine();
    for (const step of steps.filter(x => x?.length)) {
      const [what, value] = [].concat(step), fill = Array.isArray(step) && step.length > 1;
      const ok = await ev(`(() => {
        const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && e.checkVisibility?.() !== false; };   // not in a closed fold
        const name = e => (e.getAttribute('aria-label') || (e.labels && [...e.labels].map(l => l.innerText).join(' ')) || e.placeholder || e.innerText || e.name || '').trim().replace(/\\s+/g, ' ').toLowerCase();
        if (${fill}) for (const l of document.querySelectorAll('form details:not([open]) label')) if (l.textContent.trim().toLowerCase().startsWith(${JSON.stringify(what.toLowerCase())}) && l.closest('form').checkVisibility?.() !== false) l.closest('details').open = true;     // one more tap for a person
        const w = ${JSON.stringify(what.toLowerCase())}, all = [...document.querySelectorAll('${fill ? 'input,select,textarea' : 'button,a[href],summary,[role=button],[role=tab],input[type=checkbox],input[type=radio],label'}')].filter(seen);
        const near = window.lastUsed?.closest('form') || window.lastUsed?.closest('details'), first = f => { const like = all.filter(f); return like.find(e => near?.contains(e)) || like[0]; };   // two called the same: the one in the form it's already using
        const e = first(e => name(e) === w) || first(e => name(e).startsWith(w)) || first(e => name(e).includes(w)) || first(e => e.name?.toLowerCase() === w); if (!e) return false; window.lastUsed = e;
        e.scrollIntoView({ block: 'center' }); if (!${fill}) { e.click(); return true; }
        const v = ${JSON.stringify(String(value ?? ''))}; e.focus();
        if (e.tagName === 'SELECT') { const o = [...e.options].find(o => o.text === v || o.value === v) || [...e.options].find(o => o.text.includes(v)); if (!o) return false; e.value = o.value; } else e.value = v;
        for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); return true; })()`);
      if (!ok) fine();
      if (!ok) throw new Error(`on ${where}, there's no ${fill ? 'box' : 'button'} called "${what}"${fill && value != null ? ` that takes "${value}"` : ''}. On screen: ${(await ev('document.body.innerText')).replace(/\s+/g, ' ').slice(0, 300)}`);
      await (fill ? wait(60) : settle());
    }
    const text = await ev('document.body.innerText'), wide = await ev('document.documentElement.scrollWidth > innerWidth + 1'), tall = Math.max(844, await ev('Math.min(document.documentElement.scrollHeight, 1300)'));
    const first = main ? await ev(`(() => { const out = []; let last; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode, t = n.data.trim().replace(/\\s+/g, ' '), e = n.parentElement; if (!t || !e || e.closest('script,style,option') || e.checkVisibility?.() === false) continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.height || b.top > 844) continue; const at = e.closest('button,summary') || e; const line = e.closest('button') ? '[' + t + ']' : t;
        if (last && at.closest('p,h1,h2,h3,li,label,.row,nav') === last) out[out.length - 1] += ' ' + line; else out.push(line); last = at.closest('p,h1,h2,h3,li,label,.row,nav'); }
      return out.join(' / ').slice(0, 320); })()`) : '';
    await s('Emulation.setDeviceMetricsOverride', { width: 390, height: tall, deviceScaleFactor: 1, mobile: true });
    shots.push({ first, who, main, where: [where.replace(/code=\w+/, 'code=...'), ...steps.map(x => [].concat(x)[0])].join(' > ').slice(0, 46), tall, png: (await s('Page.captureScreenshot', { format: 'png' })).data });
    fine();
    if (wide) throw new Error(`the page ${where} is wider than a phone`);
    const inside = await ev(`(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach(x => x.remove()); return c.textContent + ' ' + [...document.querySelectorAll('input,textarea,option')].map(x => (x.value ?? '') + ' ' + (x.placeholder ?? '')).join(' '); })()`);
    closed.text = all.inside = inside.replace(/\s+/g, ' ');      // `closed` is only the last one, and checks run side by side: `all.inside` is this look's own
    const odd = inside.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object Object\]|\bInvalid Date\b|<\/?(b|div|span|p|br)\b[^>]*>).{0,20}/); if (odd) throw new Error(`the page ${where} shows something it shouldn't: "${odd[0].trim()}"`);
    return text;
  } finally { await b.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); server.closeAllConnections(); server.close(); }
}
