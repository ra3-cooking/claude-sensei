// The version on this computer. Keeps everything in the "saved" folder.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { run } from './core.mjs';
import { page } from './page.mjs';
import { box, port as free, who } from './saved.mjs';

let app = await import('../app.mjs');
// Once it's online, that's the one everybody uses, so that's the one to open. If it can't be reached, this one opens.
const show = url => execFile(process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open', [url], () => {});
const note = new URL('../online.json', import.meta.url); if (fs.existsSync(note) && !process.argv.includes('--here')) {
  const { link, key } = JSON.parse(fs.readFileSync(note, 'utf8')), up = await fetch(`${link}/api/me`, { signal: AbortSignal.timeout(8000) }).then(r => /json/.test(r.headers.get('content-type') || '') && r.status < 500).catch(() => false);
  if (up) { let me = key; try { me ??= JSON.parse(box.load()).data.people?.find(p => p.role === 'owner' && !p.gone)?.code; } catch {} console.log(`\n${app.name} is online, so that's the one that opens: ${link}\n`); if (!process.env.QUIET) show(`${link}/${me && !app.lock ? `?code=${me}` : ''}`); process.exit(0); }
  console.log('\nThe online one can\'t be reached, so this is the one on this computer. What you put in here stays here.');
}
let answer = run(app, box), busy = 0; const port = free(app);
// A change whose checks all work writes START.txt again. An app that's open takes it in by itself: nobody has to close it.
const told = new URL('../START.txt', import.meta.url), age = () => { try { return fs.statSync(told).mtimeMs; } catch { return 0; } }; let seen = age();
setInterval(async () => { const now = age(); if (!now || now === seen) return; seen = now; try { const next = await import(`../app.mjs?${now}`); while (busy) await new Promise(r => setTimeout(r, 20)); answer = run(next, box); app = next; console.log('Changed, and ready to use.'); } catch (e) { console.error(e); } }, 1500).unref();
const wifi = Object.values(os.networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal), phones = wifi && `http://${wifi.address}:${port}`;

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (!url.pathname.startsWith('/api/')) return page(url, res);
    delete req.headers['cf-connecting-ip']; delete req.headers['x-far']; req.headers['x-far'] = '1'; req.headers['x-from'] = req.socket.remoteAddress || 'here';   // an app that's only theirs opens with its own link everywhere, on this computer too. Wrong codes count against that one device
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > 4e6) return res.writeHead(413).end('{"why":"That\'s too big."}'); chunks.push(c); }
    busy++; let r; try { r = await answer(new Request(url, { method: req.method, headers: req.headers, ...(req.method === 'GET' ? {} : { body: Buffer.concat(chunks) }) })); } finally { busy--; }
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(phones ? { 'x-home': phones } : {}), ...(r.headers.getSetCookie().length ? { 'set-cookie': r.headers.getSetCookie() } : {}) }).end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { console.error(e); res.writeHead(500).end(); }
});
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'It\'s already open. Look for it in your browser.' : e.message); if (e.code === 'EADDRINUSE' && !process.env.QUIET) open(); process.exit(1); });
// Opening it from this computer signs in whoever runs it, so there's no code to look for.
const mine = () => { if (app.lock) return; try { return answer.key() || (answer.data().people || []).find(p => p.role === 'owner' && !p.gone)?.code; } catch {} };
const open = () => show(`http://localhost:${port}${mine() ? `/?code=${mine()}` : ''}`);
server.listen(port, () => {
  console.log(`\n${app.name} is open. Leave this window open while you use it.\n\nOn this computer: http://localhost:${port}${phones ? `\nOn phones using the same wifi: ${phones}${answer.key() ? `/?code=${answer.key()}   (private: anyone with this link gets in)` : ''}` : ''}\n\n${app.lock ? 'The codes are in START.txt, in this app\'s folder.' : who(app, answer.data())}\n`);
  if (!process.env.QUIET) open();
});
