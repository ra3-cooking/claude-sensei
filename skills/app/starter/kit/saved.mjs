// Where everything is kept on this computer, and the START.txt that says how to open the app.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { begin } from './core.mjs';
const home = path.dirname(path.dirname(fileURLToPath(import.meta.url))), saved = path.join(home, 'saved');
const store = path.join(saved, 'data.json'), at = id => path.join(saved, 'files', id);
const ready = () => fs.mkdirSync(path.join(saved, 'files'), { recursive: true });
export const box = {
  load: () => fs.existsSync(store) ? fs.readFileSync(store, 'utf8') : null,
  save: text => { ready(); fs.writeFileSync(store + '.new', text); fs.renameSync(store + '.new', store); },
  keep: (id, type, bytes) => { ready(); fs.writeFileSync(at(id), bytes); fs.writeFileSync(at(id) + '.type', type); },
  file: id => fs.existsSync(at(id)) ? { type: fs.readFileSync(at(id) + '.type', 'utf8'), bytes: fs.readFileSync(at(id)) } : null,
};
export const port = app => Number(process.env.PORT) || app.port || 4100;
export const who = (app, data) => [...(data.people || []).filter(p => !p.gone && p.code).slice(0, 30).map(p => { const what = p.role === 'owner' ? 'You, who run it' : app.helpers?.[p.role] ?? p.role; return `${p.name ? `${p.name} (${what})` : what}: ${p.code}`; }), app.hello?.(data)].filter(Boolean).join('\n');

// Once every check works: the first data is made, unless someone has already used the app, and START.txt is written.
export function hand(app) {
  const was = box.load(), old = was && JSON.parse(was);
  if (!old || (old.fresh && !fs.existsSync(path.join(home, 'online.json')))) { const next = JSON.parse(begin(app, (old?.data.people || []).map(p => p.code))); if (next.key && old?.key) next.key = old.key; box.save(JSON.stringify(next)); }     // the codes stay the ones they were told
  const { data, key } = JSON.parse(box.load()); app.upgrade?.(data);
  const up = fs.existsSync(path.join(home, 'online.json')) && JSON.parse(fs.readFileSync(path.join(home, 'online.json'), 'utf8')), me = key || data.people?.find(p => p.role === 'owner' && !p.gone)?.code;
  fs.writeFileSync(path.join(home, 'START.txt'), `${app.name.toUpperCase()}
${up ? `
IT'S ONLINE
Your own link, don't pass it on: ${up.link}/${me ? `?code=${me}` : ''}
${key ? '' : `For everybody else: ${up.link}
`}${up.keep ? `Not kept it yet? Within an hour of putting it online, sign in here: ${up.keep}
` : ''}` : ''}
To start: double click "Start here.command" in this folder. On Windows, "Start here (Windows).bat".
${app.lock ? `It asks for your code every time, and again after ${Number(app.lock) || 5} minutes left alone, because others use this computer. Keep this note where they won't look.\n` : data.people?.some(p => p.role === 'owner') ? 'It opens in your browser, signed in as whoever runs it, so you don\'t need your code on this computer.\n' : key ? 'It opens in your browser, already let in. Nobody else gets in without your code, even on this computer.\n' : ''}${up ? 'It opens the one that\'s online.' : 'Leave the window that opens running while you use it.'} If a Mac refuses the first time, right click it and choose Open.
${up ? `
Changed something about how it works? Double click "Put it online.command" again (on Windows, "Put it online (Windows).bat"). The address and everything in it stay as they are.
` : `
On this computer: http://localhost:${app.port || 4100}
On phones using the same wifi: the address shown in that window.

ON ANY PHONE, ANYWHERE
Double click "Put it online.command" (on Windows, "Put it online (Windows).bat"). It's free, takes a few minutes, and says what to do.
`}
${data.people?.some(p => p.code && !p.gone) ? 'CODES\n' : key ? `YOUR CODE\n${key}   (for a new phone or another browser. Keep it to yourself)\n` : ''}${who(app, data)}
${data.people && app.helpers ? `\n${Object.values(app.helpers).join(', ').toUpperCase()}\nIn the app, open "Helpers and their codes" and add each person by name. It shows their own code and a link to send them. Somebody who runs it with you goes in there too.\n\nThought of something else to ask them? "Change things", then "Ask them something else".\n` : ''}${data.people && app.join ? '\nEVERYBODY ELSE\nThey open the address on their phone and add themselves. It gives them a code for next time.\n' : ''}
${up ? 'Everything is kept online now. The "saved" folder has it as it was the day it went online.' : 'Everything is kept in the "saved" folder. Copy it somewhere safe now and then.'}
`);
  for (const f of ['Start here.command', 'Put it online.command']) try { fs.chmodSync(path.join(home, f), 0o755); } catch {}     // a copy that lost its permission to run gets it back
  return app.lock ? data.people?.find(p => p.role === 'owner')?.code : '';
}
