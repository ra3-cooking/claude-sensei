// Puts the app online with Cloudflare, free. The first time needs no account: whoever owns the app opens
// the "keep it" link within an hour and signs in, or Cloudflare deletes the online copy.
// This app has its own sign-in, kept apart from any other Cloudflare account on this computer, and it can
// only ever go to the place it first went. Nothing else in anyone's account is touched.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFile } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { hand } from './saved.mjs';
import * as app from '../app.mjs';

const home = path.dirname(path.dirname(fileURLToPath(import.meta.url))), at = (...p) => path.join(home, ...p);
const read = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
const slug = app.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'my-app';
const dry = process.argv.includes('--dry-run'), note = JSON.parse(read(at('online.json')) || 'null');
const own = note?.signIn || path.join(os.homedir(), '.config', 'sensei-online', `${slug}-${Date.now().toString(36)}`);
const env = { ...process.env, XDG_CONFIG_HOME: own, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' };
for (const k of Object.keys(env)) if (/^(CLOUDFLARE|CF)_/i.test(k)) delete env[k];
const tool = process.env.WRANGLER ? [process.env.WRANGLER] : ['npx', '--yes', 'wrangler@4'];
const run = (args, seen) => { const r = spawnSync(tool[0], [...tool.slice(1), ...args], { cwd: home, encoding: 'utf8', shell: process.platform === 'win32', stdio: seen ? 'inherit' : 'pipe', env: seen ? env : { ...env, CI: '1' } }); return { ok: r.status === 0, said: (r.stdout || '') + (r.stderr || '') + (r.error?.message || '') }; };
const stop = why => { console.log(why); process.exit(1); };

// Whoever owns the app double-clicked "Put it online": say what happens, and wait for a yes.
const byHand = process.argv.includes('--mine');
if (byHand) {
  console.log(`\n${note ? `This puts what's changed in ${app.name} online.` : `This puts ${app.name} on the internet, with what's in it now, so it opens on any phone. It's free.\n\nIt takes a minute or two. Then a Cloudflare page opens: sign in there, or make a free account, to keep it.`}\n`);
  const q = createInterface({ input: process.stdin, output: process.stdout }); await q.question('Press Enter to go ahead, or close this window. '); q.close(); console.log('\nPutting it online...');
}

// An app only one person uses has a private link.
const mine = JSON.parse(read(at('saved', 'data.json')) || 'null'), key = note ? note.key : mine && !Array.isArray(mine.data.people) ? mine.key || stop('Run the checks first: node moments.check.mjs') : undefined;

// The first time, what's already saved on this computer goes up with it.
const pics = at('saved', 'files'), first = at('kit', 'first.mjs'), empty = 'export default { data: null, files: [] };\n';
const files = !note && fs.existsSync(pics) ? fs.readdirSync(pics).filter(f => !f.endsWith('.type')).map(id => ({ id, type: read(path.join(pics, id + '.type')), bytes: fs.readFileSync(path.join(pics, id)).toString('base64') })) : [];
fs.writeFileSync(first, note ? empty : `export default ${JSON.stringify({ data: read(at('saved', 'data.json')) || null, files })};\n`);
fs.writeFileSync(at('wrangler.jsonc'), JSON.stringify({
  name: note?.name || slug, ...(note && { account_id: note.account }), main: 'kit/online.mjs', compatibility_date: '2026-12-01', workers_dev: true,
  assets: { directory: 'public', not_found_handling: 'single-page-application', run_worker_first: ['/api/*'] },
  durable_objects: { bindings: [{ name: 'KEEP', class_name: 'Keep' }] }, migrations: [{ tag: 'v1', new_sqlite_classes: ['Keep'] }],
}, null, 2));

let r;
if (dry) r = run(['deploy', '--dry-run']);
else if (!note || Date.now() - Date.parse(note.at) < 55 * 6e4) r = run(['deploy', '--temporary']);
else {
  r = run(['deploy']);
  if (!r.ok && /log ?in|authenticat|API_TOKEN/i.test(r.said)) { console.log('Sign in to Cloudflare in the page that opens, with the same sign-in that kept the app, and press Allow.'); run(['login'], true); r = run(['deploy']); }
}
fs.writeFileSync(first, empty);
if (dry) { console.log(r.ok ? 'Trial run fine. Nothing went online.' : r.said); process.exit(r.ok ? 0 : 1); }
const link = r.said.match(/https:\/\/[a-z0-9.-]+\.workers\.dev/)?.[0], keep = r.said.match(/https:\/\/\S*claim\S*/i)?.[0];
if (!r.ok || !link) stop(`${r.said}\n\nIt didn't go online. Nothing on this computer changed.${note ? ' If the online copy was never kept, it\'s gone: delete online.json and run this again for a new link.' : ''}`);
const share = key ? `${link}/?code=${key} (private: anyone with this link gets in)` : link;
const account = note?.account || read(path.join(own, '.wrangler', 'wrangler-temporary-account.toml')).match(/^\s*id\s*=\s*"([0-9a-f]{32})"/m)?.[1];
fs.writeFileSync(at('online.json'), JSON.stringify({ link, name: note?.name || slug, account, signIn: own, key, keep: note?.keep || keep || null, at: note?.at || new Date().toISOString() }, null, 2));
hand(app);
if (byHand && !note) {
  const me = (mine?.data.people || []).find(p => p.role === 'owner' && !p.gone)?.code;
  if (keep) execFile(process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open', [keep], () => {});
  console.log(`\n1. Keep it: sign in on the page that's opening. If you don't within an hour, the online copy is deleted.\n   ${keep}\n\n2. Your own link, for your phone. Don't pass it on:\n   ${link}/${key || me ? `?code=${key || me}` : ''}\n${key ? '' : `\n3. For everybody else:\n   ${link}\n`}\nThey're in START.txt too. From now on "Start here" opens the online one.\n`);
} else console.log(note ? `The online copy is up to date. It can take a minute to show everywhere: ${share}` : `It's online: ${share}\n\nTo keep it, they open this within an hour and sign in to Cloudflare, free. If they don't, the online copy is deleted:\n${keep}`);
