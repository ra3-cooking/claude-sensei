// For the checks. Plays the real rules on throwaway data, with any date and as many people as you like.
import * as app from '../app.mjs';
import { run, here, worth, told8 } from './core.mjs';
import { look, reach, pressed, shut, closed, filled } from './look.mjs';
import { hand, box as kept4 } from './saved.mjs';
import fs from 'node:fs';
import os from 'node:os';
process.stdout.on('error', () => {});

// A crash is said once, on one line, with the place in your own file.
const crashed = new Set();
console.error = (...x) => { const e = x.find(y => y instanceof Error), at = e && String(e.stack).match(/(app\.mjs|core\.mjs):(\d+)/), t = e ? `CRASH   ${at ? `${at[1]} line ${at[2]}: ` : ''}${e.message}` : x.join(' ').slice(0, 300); if (!crashed.has(t)) { crashed.add(t); console.log(t); } };

// A rule nobody has a button for isn't in the app. The first times a check does something as somebody, that person's screen is looked at too.
const has = new Map(), dir = new URL('../public/', import.meta.url), pages = fs.readdirSync(dir).filter(f => f.endsWith('.html')), html = pages.map(f => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n');
const same = (path, body, [p, b]) => p === path && ['record', 'list'].every(k => body?.[k] === undefined || b[k] === undefined || b[k] === body[k]);
async function button(answer, cookie, now, path, body, send) {
  const who = answer.who?.(cookie), key = `${who?.role ?? ''} ${path} ${body?.record ?? body?.list ?? ''}`, was = has.get(key) || { n: 0, path, body, who: who ? who.name || app.helpers?.[who.role] || 'whoever runs it' : 'somebody without a code' };
  if (/^\/(sign|people|join)/.test(path) || (!who && body?.key) || was.seen || was.n >= 3 || html.includes(`call('${path}'`) || html.includes(`call("${path}"`) || html.includes(`call(\`${path}`)) return send();
  const there = await reach(answer, cookie, now, pages.map(f => f === 'index.html' ? '/' : '/' + f)), r = await send();
  if (there && r.ok) { was.n++; was.seen = there.some(x => same(path, body, x)); has.set(key, was); } return r;
}

// How the owner gets a list they've already got into it, so nobody has to open the app to find out.
const paste4 = () => { const [, l] = Object.entries(app.lists || {}).find(([n, l]) => (play().data()[n] || []).length < 3 && Object.values(l.boxes).some(b => typeof (b[1] ?? 'text') === 'string' && !/^(tick|photo)/.test(b[1] ?? 'text'))) || []; return l ? `A list they've got already goes in all at once: "Change things", "Add ${/^[aeiou]/i.test(l.one) ? 'an' : 'a'} ${l.one}", "Paste in a whole list"${l.theirs ? `, and then "Give each ${l.one} a code" makes everybody's link` : ''}. ` : ''; };
const about = (r, x, data) => !r.about ? [] : [].concat(typeof r.about === 'function' ? r.about(x, data) ?? [] : x[r.about]);
let unused = [], good = 0, bad = 0, busy = 0, end, note = '', own = false, main;
// What app.mjs sent itself comes first: the starter's own parts are long, and hardly ever what's wrong.
const brief = t => { try { const { today, time, role, name, setup, records, people, join, each, ...own } = JSON.parse(t); return `${name || role || 'nobody'} got ${JSON.stringify(own)}${records ? ` and records ${Object.entries(records).map(([k, r]) => `${k}: ${JSON.stringify(r.items.map(({ log, ...x }) => x))}${r.out?.length ? ` (crossed out or waiting, so not counted: ${JSON.stringify(r.out.map(({ log, ...x }) => x))})` : ''}`).join(' ')}` : ''}`; } catch { return t; } };
const lines = fs.readFileSync(new URL('../moments.check.mjs', import.meta.url), 'utf8').split('\n');
export async function check(line, scene) {
  busy++; clearTimeout(end); const t = play(), left = () => JSON.stringify(t.data()).length;
  told8.on = !own; told8.off = own && !line.startsWith('Every button'); if (line.startsWith('Every button')) told8.on = true;
  try { await scene(t); if (!own) for (const k of t.tries()) told8.yes.add(k); good++; if (!own) console.log('works   ' + line); if (!own && (!main || left() > main.size)) main = { t, size: left() }; }
  catch (e) {
    bad++; const at = String(e.stack).match(/moments\.check\.mjs:(\d+)/)?.[1], word = at && e.plain && /seen|look/.test(lines[at - 1]) && [...lines[at - 1].matchAll(/includes\((['"`])(.+?)\1\)/g)].map(m => m[2]).find(w => !t.last().includes(w));
    const where = !word ? '' : closed.text.includes(word) ? `\n        "${word}" is on that page, but inside something closed: tap what opens it first` : `\n        "${word}" isn't on that page, closed parts included`;
    console.log(`BROKEN  ${line}\n        ${(e.message || String(e)).split('\n')[0]}${at ? `\n        line ${at}: ${lines[at - 1].trim().slice(0, 260)}` : ''}${where}${e.plain && t.last() ? `\n        the last answer was: ${brief(t.last()).slice(0, 700)}` : ''}${at && !own ? `\n        it was ${t.when()} in this check (t.at changes that)` : ''}`);
  }
  process.exitCode = bad ? 1 : 0;
  if (!--busy) end = setTimeout(async () => { if (!own) { own = true; await always(); return; } await shut(!bad, /page\(\s*\{/.test(html)); if (!bad) { const key = hand(app); note = (key ? `. It's locked, and their code is ${key}: tell them` : '') + '. That\'s everything tried: each page opened on a phone as everybody, nothing cut off, and every button pressed. "Start here" opens it' + (key ? '' : ', signed in on this computer') + ', and START.txt says how the others get in. ' + paste4() + 'Nothing left to look at, so tell them'; } }, 300);   // once the last one is done
}
// What's checked for every app, so nobody has to write it.
async function always() {
  const code = fs.readFileSync(new URL('../app.mjs', import.meta.url), 'utf8'), page = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'), routes = [...new Set([...code.matchAll(/['"`]POST (\/[\w/-]+)['"`]/g)].map(m => m[1]))];
  const taken4 = Object.entries(app.records || {}).flatMap(([n, r]) => Object.keys(r.boxes || {}).filter(k => ['id', 'log', ...(r.price ? ['cash', 'paid', 'fixed'] : []), ...(r.line ? ['line'] : []), ...(r.steps ? ['step', 'days'] : []), ...(app.period?.of?.includes(n) ? ['period'] : [])].includes(k)).map(k => `${n}.${k}`));
  await check('Being stopped never sounds like being saved', async () => { const m = code.match(/\b(askFirst|firm|no)\(\s*(['"`])((?:it(?:\\'|')?s|that(?:\\'|')?s|this is)\s+(?:now\s+)?(?:down as|marked|saved|recorded|put down|done\b|gone in\b)|saved\b|thank)[^\n]{0,60}/i); if (m) throw new Error(`"${m[3]}..." is said when nothing's been saved. Say what's in the way: "It counts as done once the boss has had a look."`); });
  if (taken4.length) await check('Every box has a name of its own', async () => { throw new Error(`the kit keeps something else under that name on those, so call the box something else: ${taken4.join(', ')}`); });
  await check('Boxes that make no sense are refused, never saved as 0', async () => {
    const m = code.match(/(Number|parseInt|parseFloat)\(\s*(body|query)[.[][^)]*\)?|\+(body|query)\.\w+|(body|query)\.\w+ *(\|\||\?\?) *0/); if (m && !/\bid\b/i.test(m[0])) throw new Error(`read "${m[0]}" with count(), pence() or date(), so "abc" is refused`);
  });
  await check('It opens with nothing in it yet, on a phone', async t => { const p = (app.blank({ code: () => 'x', person: () => ({}) }).people ? await t.as('owner').catch(() => t.person()) : t.person()); await p.look('/'); });
  const real = theirs(); let view = main;
  if (real) await check('What they\'ve put in is all there, and opens for everybody', async () => {
    const count = d => Object.fromEntries(Object.keys({ ...app.lists, ...app.records }).map(n => [n, (d[n]?.all ?? d[n] ?? []).length])), was = count(JSON.parse(real.text).data), now = count(real.t.data()); for (const n in was) must(now[n] >= was[n], `${was[n] - now[n]} of the ${n} they've put in are gone`);
    // What's different on their screens since before the change, so nobody has to go and look.
    let was4 = {}; try { was4 = JSON.parse(fs.readFileSync(snap4, 'utf8')); } catch {}
    for (const p of real.each) { const ls = (await (await p.in()).reach('/'))?.lines, old = was4[p.name]; if (!ls || !old) continue; const plus = ls.filter(l => !old.includes(l)), less = old.filter(l => !ls.includes(l)); diff4.push(`- ${p.name}: ${plus.length || less.length ? `${plus.length ? `now: ${plus.slice(0, 14).join(' / ')}` : ''}${plus.length && less.length ? '\n  ' : ''}${less.length ? `no longer: ${less.slice(0, 14).join(' / ')}` : ''}` : 'nothing'}`); }
    view = { t: real.t };
  });
  if (real) { const l9 = real.t.data()?.told9 || []; if (l9.length) await check('What they told the app in their own words is built in', async () => { throw new Error(`still waiting: ${l9.map(t => `[${t.k}] "${t.words}"`).join(' / ')}. Make each one an answer of that question in settings, the one it starts on, and what the app goes by`); }); }
  if (diff4.length) console.log(`\nWhat's different on their screens, with what they've put in:\n${diff4.join('\n').slice(0, 3500)}\n`);
  if (view) await check('The main screens open, full, on a phone', async () => {
    const { t } = view, alone = !Array.isArray(t.data().people), o = await t.as('owner'), names = [...page.matchAll(/(?:pages|tabs)\s*[=(]\s*\{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/(\w+)\s*:/g)].map(x => x[1]));
    const who = alone ? '!They' : '!Whoever runs it'; await o.look('/', who); for (const n of [...new Set(names)].slice(1, 3)) await o.look('/#' + n, who);
    // Whoever has the link and no code: what they see, and what they read once it's sent.
    const free = alone ? null : Object.entries(app.records || {}).find(([, r]) => r.anyone); if (free) { const [name, r] = free, c = t.copy(), p = c.person(), boxes = (await p.me()).records?.[name]?.boxes || [], used = new Set(c.data()[name].map(x => String(x[r.single])));
      const fill = boxes => Object.fromEntries(boxes.map(([k, , kind, blank]) => [k, /^rows/.test(kind) && !Array.isArray(kind) ? (blank.each ? blank.lines.map(l => ({ of: l.of, ...fill(blank.boxes) })) : [fill(blank.boxes)]) : Array.isArray(kind) ? (kind.find(([v]) => k !== r.single || !used.has(String(v))) || [''])[0] : kind.endsWith('?') || blank ? '' : /^(text|long)/.test(kind) ? 'Zuzu' : /^number|^money/.test(kind) ? 1 : kind === 'date' ? c.day() : kind === 'time' ? '10:00' : kind === 'phone' ? '07700 900123' : kind === 'email' ? 'zuzu@example.com' : kind === 'photo' ? pic4 : ''])), body = fill(boxes);
      const went = await p('POST', '/record/add', { record: name, ...body, sure: true }), now = went.ok && (await p.me()).sent?.at(-1)?.now; await c.person().look('/', `!Anybody with the link${now ? ` (once it's sent, they read "${now}")` : ''}`); }
    if (!alone) for (const r of [...Object.keys(app.helpers || {}), ...(app.join ? [app.join.role] : [])]) await (await t.as(r).catch(() => t.as('Zoe Try', r))).look('/', '!' + (app.helpers?.[r] || r));
  });
  const notes = fs.existsSync(new URL('../moments.md', import.meta.url)) ? fs.readFileSync(new URL('../moments.md', import.meta.url), 'utf8') : '', kit = code.replace(/\/\/.*$/gm, '');
  // Every rule guessed at in moments.md is one the app asks about, and one that changes something.
  const some4 = notes.match(/some do,? some don.?t[^\n]*\n([\s\S]*?)(?=\n#|\n\n(?![-*\d])|$)/i)?.[1].split('\n').map(l => l.trim()).filter(l => /^([-*]|\d+[.)])\s/.test(l)) || [], asks4 = Object.entries(app.settings || {}).filter(([, s]) => s[3] === 'ask').map(([k]) => k);
  if (Object.keys(app.records || {}).length && notes) await check('The app asks about every rule that was guessed', async () => {
    const plain = kit.replace(/export const settings\s*=[\s\S]*?\n(?=export |const |function )/, ''), named = l => l.match(/\[(\w+)\]\s*[.]?$/)?.[1], loose = some4.filter(l => !asks4.includes(named(l))), idle = asks4.filter(k => !new RegExp(`(\\.|\\b)${k}\\b`).test(plain));
    if (some4.length < 12) throw new Error(`moments.md has ${some4.length} rules under "Some do, some don't", each on its own line starting with "-". Think of 16 to 18 that places like this have, end each with [the name of its setting], and give each a setting with 'ask' in app.mjs`);
    if (loose.length) throw new Error(`the app never asks about: ${loose.map(l => l.replace(/^[-*\d.)\s]+/, '').slice(0, 90)).join(' / ')}. Give each a setting with 'ask' that changes what happens, and end the line with its name, like [rush]`);
    if (idle.length) throw new Error(`it asks about ${idle.join(', ')}, but nothing goes by the answer`);
  });
  // Let go again, and still counted as asked for: whoever comes later is told there's nothing left.
  for (const [n, r] of Object.entries(app.records || {})) if (r.sealed?.left && !r.sealed.free) { const go = Object.values(r.buttons || {}).map(p => typeof p?.[0] === 'string' ? p[0] : '').find(w => /\blet (it|this|them|mine) go\b|\bgive (it|this) up\b|don't want (it|this) (now|after all|any ?more)/i.test(w)); if (go) await check('What\'s let go is there for the others', async () => { throw new Error(`"${go}" on ${n}, but it still counts as asked for, so whoever comes later never sees it. Say so in sealed: free: x => x.let (whatever that button sets)`); }); }
  // "Not till everybody's finished" is one line in the kit, and by hand it's always half done: the owner sees early, or it's in the page and only hidden.
  const till5 = notes.split('\n').find(l => /\b(see|sees|seen|shown|know|knows|hidden|secret)\b/i.test(l) && /\b(till|until|before|once|when)\b[^.\n]{0,20}\b(everybody|everyone|they've all|they all|all of them|all of you)\b[^.\n]{0,24}\b(finished|done|chosen|picked|answered|voted|in)\b/i.test(l));
  if (till5 && !/\bsealed\s*:/.test(kit)) await check('Nobody sees till everybody has finished', async () => { throw new Error(`moments.md says "${till5.replace(/^[-*\d.)\s]+/, '').slice(0, 120)}". That's \`sealed\` on the record, in kit/README.md: it holds for the owner too, and says who's still to go`); });
  // No codes at all, and other people's numbers in it: then it's about them, and they'd want to put theirs in and see it.
  const reach = Array.isArray(play().data().people) ? [] : Object.entries({ ...app.lists, ...app.records }).filter(([, l]) => Object.values(l.boxes || {}).some(b => /^(phone|email)\??$/.test(b[1] ?? ''))).map(([n]) => n);
  if (reach.length) await check('The people in it can get in themselves', async () => {
    const why = notes.match(/\bnobody else gets in:?\s*([^\n]+)/i)?.[1] || '';
    if (why.replace(/[^a-z]/gi, '').length < 12 || /\b(ring|text|phone|call|tell|message|ask|email)s? (you|me|them|him|her)\b|only (you|they|the owner|whoever runs it)|\b(don't|doesn't|never|can't) (use|open|need|have)\b|not asked|for now|\byet\b/i.test(why)) throw new Error(`${reach.join(' and ')} ${reach.length > 1 ? 'have' : 'has'} other people's numbers in it, and none of them has a way in. They ring or text now because there's nothing else. Give blank() its \`people\` and them a code each (\`theirs\`), or \`anyone\` if they've never been before, so they put theirs in and see what's happening with it. If they must never know about it, like presents, write "Nobody else gets in: " and why in moments.md`);
  });
  const roles = Object.entries(app.helpers || {}).concat(app.join ? [[app.join.role, 'Whoever joins']] : []), acts = r => Object.values(app.records || {}).some(x => x.anyone || (x.who || []).includes(r) || (x.does || []).includes(r) || Object.values(x.buttons || {}).some(b => b[2]?.who?.includes(r) || b[2]?.theirs)) || Object.values(app.lists || {}).some(l => l.theirs?.[r] && !l.read?.includes(r)) || new RegExp(`only\\([^)]*['"]${r}['"]`).test(kit), idle = roles.filter(([r, w]) => !acts(r) && !new RegExp(`\\b(${r}|${String(w).replace(/[^\w ]/g, '.')})s?\\b[^\\n]*\\bonly looks?\\b`, 'i').test(notes));
  if (roles.length) await check('Everybody with a code can do something with it', async () => { if (idle.length) throw new Error(`${idle.map(([, w]) => w).join(' and ')} can only look. What do they ring or tell the owner now? They put that in themselves: \`who: ['${idle[0][0]}']\` on the record. If they really only look, write "${idle[0][1]} only looks" in moments.md`); });
  // What a box promises about who reads it has to be true.
  const loud = Object.values(app.records || {}).flatMap(r => Object.entries(r.boxes || {}).flatMap(([k, b]) => { const w = String(b[0]), others = (r.does || []).length || (r.read || []).length || r.together; if (!/\b(private|only|just|nobody else)\b[^.?]*\b(sees?|reads?|knows?|gets?|told|shown)\b|\bkept private\b|\bnot shown\b/i.test(w)) return [];
    if (app.helpers && r.hide?.[k] !== true && !/\b(whoever runs|me|us|we|i|owner|boss|office|and|or|you)\b/i.test((w.match(/\b(private|only|just|nobody else)\b.*$/i) || [''])[0])) return [`"${w}" is sent to whoever runs it as well: say so in the box`]; const named = [...(r.does || []), ...(r.read || [])].some(h => new RegExp(`\\b(${[h, ...String(app.helpers?.[h] || h).split(/\W+/).filter(x => x.length > 3)].join('|')})`, 'i').test(w)); return others && !named && !r.hide?.[k] && !Object.values(r.when || {}).length && /private|not shown|office|whoever runs/i.test(w) ? [`"${w}" is sent to everybody who reads or does a ${r.one}: \`hide: { ${k}: [...] }\``] : []; }));
  if (loud.length) await check('A box keeps what it promises about who reads it', async () => { throw new Error(loud.slice(0, 3).join('; ')); });
  if (/£\s?\d/.test(notes + kit) && !app.sign && !/Europe\/London/.test(app.zone || here())) await check('Money is in their money', async () => { throw new Error('moments.md talks in £. Add `export const sign = \'£\'` to app.mjs, or it follows this computer'); });
  if (/€\s?\d/.test(notes + kit) && !app.sign) await check('Money is in their money', async () => { throw new Error('moments.md talks in €. Add `export const sign = \'€\'` to app.mjs, or it follows this computer'); });
  const spare = { front: ['front', 'serious, stays on top'], about: ['about', "somebody it's about sees it"], price: ['price', 'what it costs or comes to'], steps: ['steps', "where it's got to"], when: ['when', 'only asked, or only seen, by some'], room: ['room', 'only so many'], period: ['period', 'each week, month or year'], second: ['second', 'somebody else agrees it'], number: ['number', 'carries on from their book'], each: ['each', 'something of their own for everybody'], seen: ['seen', 'a change they have to see first'] };
  unused = Object.entries(spare).filter(([k]) => !new RegExp(`\\b${k}(:|\\s*=)`).test(kit)).map(([, [k, w]]) => `${k} (${w})`);
  await check('Everything the checks do has a button, on the screen of the one who does it', async () => {
    const none = [...has.values()].filter(x => !x.seen && x.path !== '/record/asked' && !pressed.some(y => same(x.path, x.body, y))).map(x => `${x.path}${x.body?.record ? ` for ${x.body.record}` : ''} (${x.who})`);
    if (none.length) throw new Error(`these work when they're sent, but there was no button for them on that person's screen: ${none.join(', ')}. Usually the page is waiting for something it's never sent. If the button only comes after a search or another press, do it with \`look\` in a check`);
  });
  await check('Every button, pressed again and again, and any day after: it still opens', async () => {
    if (!main) throw new Error('this one needs one of your own checks to work first: fix those, and leave this'); const { t } = main, alone = !Array.isArray(t.data().people), broke = new Set(), dead = new Set(), jobs = [], again = [], from = Date.now(), late = () => Date.now() - from > 40000;     // drawing a screen after each press is slow: one of each kind first, and after 40 seconds the rest are pressed once
    const opens = async (all, what) => { for (const x of all) if ((await x('GET', '/me')).status >= 500) { broke.add(what); return false; } return true; };
    for (const role of alone ? [''] : ['owner', ...Object.keys(app.helpers || {}), ...(app.join ? [app.join.role] : [])]) {
      const me = await t.copy().as(role).catch(() => null), there = me && await me.reach(), kinds = {}, whom = role === 'owner' ? 'whoever runs it' : app.helpers?.[role] || role || 'the one who uses it';
      for (const [path, first, isForm, label, where] of there || []) {
        const kind = `${path} ${first.record ?? first.list ?? ''} ${label}`; if (/^\/(sign|join|people\/(new-code|add))/.test(path) || (kinds[kind] = (kinds[kind] || 0) + 1) > 2) continue;
        (kinds[kind] > 1 ? again : jobs).push(async () => {
          const d = t.copy(), x = await d.as(role), o = alone ? x : await d.as('owner'), what = `"${label}" (${path}) by ${whom}`; let body = first, fine = true;
          for (let i = 1; i <= 5 && fine && body; i++) {       // like a person: press, look at the screen it draws, and press that one again
            const r = await x('POST', path, { ...body, sure: true }); if (r.status === 403 && !isForm && i === 1) dead.add(what);
            if (r.status >= 500) { broke.add(`${what}${i > 1 ? `, ${i} times` : ''}`); fine = false; } else fine = await opens([x, o], `${what}${i > 1 ? `, ${i} times` : ''}`);
            if (isForm || !r.ok || !fine || late()) break;
            const like = y => Object.keys(body).filter(k => y[1][k] === body[k]).length, next = (await x.reach(where) || []).filter(y => y[0] === path && y[3] === label && y[2] === isForm).sort((a, b) => like(b) - like(a))[0]; if (!next || JSON.stringify(next[1]) === JSON.stringify(body) && i > 2) break; body = next[1];
          }
          for (const days of [1, 7, 32, 366]) if (fine) { d.later(days); fine = await opens([x, o], `${what}, then ${days} days later`); }
        });
      }
    }
    jobs.push(...again); await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) await jobs.shift()(); }));
    if (broke.size) throw new Error(`the app breaks after pressing ${[...broke].slice(0, 4).join('; ')}. The CRASH line says where`);
    if (dead.size) throw new Error(`there's a button on their own screen that they aren't allowed to press: ${[...dead].slice(0, 4).join('; ')}. Let them, or don't show it to them`);
  });
  // A box that's needed and isn't on the form yet: they can't send it, and can't see why.
  if (Object.values(app.records || {}).some(r => Object.values(r.when || {}).some(w => typeof w === 'function'))) await check('Everybody can send in their form as it stands', async () => {
    if (!main) return; const stuck = new Set(), live = Object.entries(app.records).filter(([, r]) => Object.values(r.when || {}).some(w => typeof w === 'function')).map(([n]) => n);
    // Nobody has answered yet, so everybody has their form. Then a few of each kind of person, the ones whose forms aren't the same.
    let t0 = main.t.copy(d => { for (const n of live) if (Array.isArray(d[n])) d[n] = []; else d[n].all = []; }); if ((await t0.person()('GET', '/me')).status >= 500) t0 = main.t;
    const all = Array.isArray(t0.data().people) ? t0.data().people.filter(p => !p.gone && p.role !== 'looks') : [], some = [], kinds = {};
    for (const p of all.slice(0, 60)) { const x = t0.copy().person(); if (!(await x('POST', '/sign-in', { code: p.code })).ok) continue; const b = (await x.me()).records || {}, k = `${p.role} ${JSON.stringify(live.map(n => b[n]?.boxes?.map(b => [b[0], !!b[4], [b[4] || []].flat().length > 2])))}`; if ((kinds[k] = (kinds[k] || 0) + 1) < 2 && some.length < 8) some.push(p); }
    for (const p of all.length ? [...some, null] : [null]) { const t = t0.copy(), x = t.person(); if (p && !(await x('POST', '/sign-in', { code: p.code })).ok) continue;
      for (const [path, body] of await x.fill(live) || []) { const c = t0.copy(), y = c.person(); if (p) await y('POST', '/sign-in', { code: p.code }); const r = await y('POST', path, { ...body, sure: true }), why = r.body?.why || ''; const box = !r.ok && Object.entries(app.records[body.record]?.boxes || {}).find(([k, b]) => !(k in body) && /^(Put in|Choose|Pick|")/.test(why) && why.toLowerCase().includes(String(b[0]).replace(/\?$/, '').toLowerCase())); if (box) stuck.add(`${p ? p.name || app.helpers?.[p.role] || 'whoever runs it' : 'somebody without a code'} is told "${why}" and there's no "${box[1][0]}" on the form`); } }
    if (stuck.size) throw new Error(`${[...stuck].slice(0, 3).join('; ')}. Its \`when\` says yes only once it's sent: go by what's in the form, like \`r.coming === 'Yes'\`, or make it a \`?\` box`);
  });
  // What's put in has to turn up somewhere, or people put it in again.
  await check('What\'s just been put in is on the screen', async () => {
    const lost = []; for (const [name, r] of Object.entries(app.records || {})) {
      if (!main) return; const t = main.t.copy(), o = await t.as('owner'), like = (await o.me()).records?.[name]?.items.at(-1), word = Object.keys(r.boxes).find(k => /^(text|long)\??$/.test(r.boxes[k][1] ?? 'text')); if (!like || !word) continue;
      const body = Object.fromEntries(Object.entries(r.boxes).map(([k, b]) => [k, k === word ? 'Zuzu 4417' : k === r.day ? t.day() : b[1] === 'money' || b[1] === 'money?' ? like[k] === '' ? '' : like[k] / 100 : like[k]]));
      if (!(await o('POST', '/record/add', { record: name, ...body, sure: true })).ok || !JSON.stringify(t.data()[name].all ?? t.data()[name]).includes('Zuzu 4417')) continue; const there = await o.reach(); if (there && !there.words.includes('Zuzu 4417')) lost.push(r.one);
    }
    if (lost.length) throw new Error(`a new ${lost.join(' and a new ')} says "Saved" and then can't be seen anywhere, folds and tabs included. Show the newest ones by the form, whatever is chosen or filtered`);
  });
  // Customers, tenants, parents: the ones who join, and the ones something is `about` who can't read everybody's.
  const whose = [...new Set([app.join?.role, ...Object.values(app.lists || {}).flatMap(l => Object.keys(l.theirs || {})), ...Object.keys(app.helpers || {}).filter(h => { const ids = new Set((main?.t.data().people || []).filter(p => p.role === h).map(p => p.id)); return Object.entries(app.records || {}).some(([n, r]) => r.about && !(r.read || []).includes(h) && !(r.together && (r.who || []).includes(h)) && main && main.t.data()[n].some(x => about(r, x, main.t.data()).some(i => ids.has(i)))); })])].filter(Boolean);
  for (const role of whose) await check(`Somebody who's a ${app.helpers?.[role] || role} isn't sent anybody else's things`, async () => {
    if (!main) return; const t = main.t.copy(), o = await t.as('owner'), found = new Set(), all = t.data().people.filter(p => p.role === role && !p.gone), wide = r => (r.together && (r.who || []).includes(role)) || (r.read || []).includes(role);
    for (const name of ['Zuzu Quill', 'Ivor Blank'].slice(all.length)) await o('POST', '/people/add', { name, role });
    const people = t.data().people.filter(p => p.role === role && !p.gone).slice(0, 8), d = t.data(), open = JSON.stringify(Object.entries({ ...app.lists, ...app.records }).filter(([, r]) => wide(r)).map(([n]) => d[n]));
    for (const me of people.slice(0, 3)) {
      const x = t.person(); if (!(await x('POST', '/sign-in', { code: me.code })).ok) continue; const got = JSON.stringify(await x.me()), sent = v => String(v ?? '').length > 2 && !open.includes(JSON.stringify(v)) && got.includes(JSON.stringify(v));
      for (const p of people) if (role === app.join?.role && p !== me && p.name !== me.name && sent(p.name)) found.add(`the name of somebody else who joined`);
      for (const [n, r] of Object.entries({ ...app.lists, ...app.records })) if (!wide(r)) { const has = (y, p) => about(r, y, d).includes(p.id) || Object.keys(r.boxes).some(k => y[k] === p.id), word = Object.keys(r.boxes).find(k => /^(text|long)\??$/.test(r.boxes[k][1] ?? 'text')); if (!word) continue;
        const mine = d[n].filter(y => has(y, me)).map(y => y[word]); for (const y of d[n]) if (!has(y, me) && people.some(p => has(y, p)) && !mine.includes(y[word]) && y.log?.by !== me.id && sent(y[word])) found.add(`somebody else's ${r.one}`); }
    }
    if (found.size) throw new Error(`they're sent ${[...found].join(' and ')}. A list to choose from is made with who's asking: \`(data, who) => data.horses.filter(h => who?.role === 'owner' || h.owner === who?.id).map(...)\`. What \`api\` returns needs the same`);
  });
  await check('Helpers aren\'t sent how to reach people, unless they\'re ticked for it', async () => {
    const how = b => !/\b(vet|doctor|gp|emergency|next of kin)\b/i.test(b[0]) && (/^(phone|email|address)\??$/.test(b[1]) || /\b(phone|mobile|e-?mail|address)\b/i.test(b[0])), found = new Set(), named = b => /^(text|long)\??$/.test(b[1] ?? 'text') && /^((your|full|first|last|their|contact|caller'?s|sender'?s)\s+)*name\b|\bstreet\b/i.test(b[0]);
    for (const role of Object.keys(app.helpers || {})) {
      if (!main) return; const t = main.t.copy(), x = await t.as(role).catch(() => null); if (!x) continue; const d = t.data(), p = d.people.find(y => y.id === x.id); if (p.contacts) continue; const got = JSON.stringify(await x.me()), theirs7 = (r, y) => (y.log?.taken?.by === x.id && !y.log.did && !y.log.cant) || y.log?.by === x.id || y.id === x.id || about(r, y, d).includes(x.id) || (r.theirs?.[role] || []).some(b => y[b] === x.id);      // the same number on two of them, and one's their own, is no leak
     
      for (const [n, r] of [...Object.entries({ ...app.lists, ...app.records }), ['people', { boxes: app.join?.boxes || {} }]]) for (const y of d[n] || []) for (const k in r.boxes) if ((how(r.boxes[k]) || (r.anyone && named(r.boxes[k]))) && !r.show?.[k]?.includes(role) && !theirs7(r, y) && !(d[n] || []).some(z => z[k] === y[k] && theirs7(r, z)) && String(y[k] ?? '').length > 5 && got.includes(JSON.stringify(y[k]).slice(1, -1))) found.add(`${app.helpers[role]} is sent "${r.boxes[k][0]}"${r.one ? ` of a ${r.one}` : ''}`);
    }
    if (found.size) throw new Error(`${[...found].slice(0, 3).join('; ')}. Leave it out of what \`api\` returns, unless they said this helper needs it: then \`show: { phone: ['helper'] }\``);
  });
  await check('Nobody\'s name is in the page itself, which everyone is sent', async () => {
    const d = play().data(), said = new Set([...(d.people || []).map(x => x.name), ...Object.entries({ ...app.lists, ...app.records }).flatMap(([n, l]) => (d[n] || []).flatMap(x => Object.entries(l.boxes).filter(([, b]) => /^(phone|long)\??$/.test(b[1])).map(([k]) => x[k])))].map(x => String(x ?? '').trim()).filter(x => x.length > 2 && !Object.values(app.helpers || {}).includes(x) && !/^(owner|boss|staff|desk|me|you|will|may|mark|bill|sue|rich|grant|art|dot|hope|grace|joy|sunday|june|april)$/i.test(x)));
    const shown = html.replace(/placeholder|<title>[^<]*<\/title>|<h1>[^<]*<\/h1>/g, ''), there = [...said].filter(x => new RegExp(`(?<![\\p{L}\\p{N}])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u').test(shown));
    if (there.length) throw new Error(`index.html has ${there.map(x => `"${x}"`).join(', ')} written in it, and anybody can read that. Send it from \`api\`, only to the ones who may see it`);
  });
  await check('Money never goes in without who it\'s for', async () => {
    const loose = Object.values(app.records || {}).flatMap(r => { const b = Object.entries(r.boxes); return !b.some(([, x]) => x[1] === 'money') ? [] : b.filter(([k, x]) => x[2] === '?' && typeof x[1] === 'function' && (k === r.about || /\b(who|whose|maker|person|customer|member|for|from)\b/i.test(x[0]))).map(([, x]) => `a ${r.one} can be saved with "${x[0]}" left empty`); });
    if (loose.length) throw new Error(`${loose.join('; ')}. Take off the '?' so they pick somebody: it can be changed after. One on their page that's in doubt goes in \`blank\` with the likelier one, and \`front\` asks`);
  });
  if (!Array.isArray(play().data().people)) return void await check('Nothing is lost on a restart', async t => { const was = JSON.stringify(t.data()); t.restart(); must(JSON.stringify(t.data()) === was); });
  await check('Somebody without a code sees nothing and changes nothing', async t => {
    const x = t.person(), { records, setup, people } = await x.me(); must(!setup && !people?.length && !Object.values(records || {}).some(r => r.items.length || r.out.length), 'a stranger is sent what\'s kept inside');
    if (app.strangers?.includes('/me')) { const all = main?.t || t, got = JSON.stringify(await all.copy().person().me()), said = (all.data().people || []).map(p => p.name).filter(n => n?.length > 2 && got.includes(`"${n}"`)); must(!said.length, `a stranger is sent people's names: ${said.slice(0, 3).join(', ')}`); }
    for (const path of ['/settings', ...Object.keys(app.lists || {}).length ? ['/list/add'] : [], '/people/add']) await refused(x('POST', path, { list: Object.keys(app.lists || {})[0], name: 'Zed', role: Object.keys(app.helpers || {})[0] }));
    for (const [record, r] of Object.entries(app.records || {})) if (!r.anyone) await refused(x('POST', '/record/add', { record }));
    for (const path of routes.filter(r => !(app.strangers || []).includes(r))) { const r = await x('POST', path, {}); must(!r.ok && r.status < 500, `a stranger can use ${path} (if that's right, add it to \`strangers\` in app.mjs)`); }
  });
  await check('Nothing is lost on a restart', async t => { const was = JSON.stringify(t.data()); t.restart(); must(JSON.stringify(t.data()) === was); });
}
const still8 = () => Object.entries(app.settings || {}).filter(([k, s]) => s[3] === 'ask' && !told8.yes.has(k)).map(([k, s]) => `"${s[0]}" [${k}]`);
process.on('exit', () => good + bad && console.log(`\n${good} work, ${bad} broken${note}${!bad && still8().length ? `\nNothing came out differently in any check, or under any button, with another answer to: ${still8().join(', ')}. If it should have, it isn't wired in yet.` : ''}${!bad && unused.length ? `\nNot used here: ${unused.join(', ')}. That's fine unless it's true of their life.` : ''}`));
// Long words are cut short, with how many there are, and a change says only what changed.
const long4 = s => { s = String(s ?? ''); return s.length > 160 ? `${s.slice(0, 110)}... (${s.trim().split(/\s+/).length} words)` : s; };
const bits4 = (a, b) => { a = String(a ?? ''); b = String(b ?? ''); if (a.length + b.length < 200) return `${a || 'empty'} -> ${b || 'empty'}`; const A = a.split(/(?<=[.!?\n])\s+/), B = b.split(/(?<=[.!?\n])\s+/), out = A.filter(x => !B.includes(x)).join(' '), into = B.filter(x => !A.includes(x)).join(' '); return `"${out.slice(0, 300)}" -> "${into.slice(0, 300)}"`; };
const snap4 = `${os.tmpdir()}/moments-${new URL('..', import.meta.url).pathname.replace(/[^a-z0-9]+/gi, '-').slice(-90)}.json`, diff4 = [];
// What's really been put in, in a copy: a moment after the last of it. Nothing done here is kept.
function theirs() {
  const text = kept4.load(); if (!text || JSON.parse(text).fresh) return; const t = play(), last = [...text.matchAll(/"at":"(\d{4}-\d\d-\d\d) (\d\d:\d\d)"/g)].map(m => m[1] + 'T' + m[2]).sort().at(-1); t.put(text, Math.max(Date.now(), last ? wall4(last) + 6e4 : 0));
  const people = t.data().people, busy = p => JSON.stringify(t.data()).split(JSON.stringify(p.id)).length, each = !Array.isArray(people) ? [{ name: 'They', in: async () => t.person() }] : ['owner', ...Object.keys(app.helpers || {}), ...(app.join ? [app.join.role] : [])].map(r => people.filter(p => p.role === r && !p.gone).sort((a, b) => busy(b) - busy(a))[0]).filter(Boolean).map(p => ({ name: `${p.name || 'You'} (${p.role})`, in: async () => { const x = t.person(); await yes(x('POST', '/sign-in', { code: p.code })); return x; } }));
  return { text, t, each };
}
// node kit/since.mjs: all that's needed before a change. Codes, phone numbers and addresses are left out.
export async function since() {
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').trim(), real = theirs(); { let b9; try { b9 = JSON.parse(real?.text || '{}'); } catch {} const l9 = b9?.data?.told9 || b9?.told9 || []; if (l9.length) console.log(`===== THEY'VE TOLD THE APP THIS, in their own words, where none of a question's answers fitted. Build every one of them now, whatever else they've asked for: make it one of that question's answers in \`settings\`, the one it starts on\n${l9.map(t => `[${t.k}] ${t.q} "${t.words}" (${t.at})`).join('\n')}\n`); }
  console.log(`${read('moments.md')}\n\n===== app.mjs\n${read('app.mjs')}\n\n===== What's been put in`);
  if (!real) return console.log('Nothing yet.'); await (await real.each[0].in()).me(); const d = real.t.data(), book = JSON.parse(real.text), all = n => d[n]?.all ?? d[n] ?? [];
  const word = (r, k, v, w) => w?.[k] || (v === true ? 'yes' : /^money/.test(r.boxes[k][1]) ? (v / 100).toFixed(2) : /^photo/.test(r.boxes[k][1]) ? 'a photo' : v), shy = b => /^(phone|email|address)/.test(b[1] ?? '') || /phone|e-?mail|address|code\b/i.test(b[0]), keys = r => Object.keys(r.boxes).filter(k => !shy(r.boxes[k])), full = v => v !== '' && v !== null && v !== undefined && v !== false;
  let page4 = 0; const items = Object.entries(app.records || {}).flatMap(([n, r]) => all(n).map(x => { const l = x.log || {}; if (l.name === 'From your page' && !l.was && !l.back && !l.did && !l.taken) return (page4++, null); const had = [...(l.was || []), { ...x, log: { at: (l.changed || l).at, name: (l.changed || l).name, words: l.words } }];
    const story = had.map((v, i) => !i ? `put in ${v.log.at ?? '?'} by ${v.log.name || 'them'}` : `changed ${v.log.at} by ${v.log.name || 'them'}: ${keys(r).filter(k => JSON.stringify(v[k]) !== JSON.stringify(had[i - 1][k])).map(k => `${k} ${bits4(word(r, k, had[i - 1][k], had[i - 1].log?.words), word(r, k, v[k], v.log.words))}`).join(', ') || 'nothing much'}`);
    for (const [k, what] of [['taken', 'taken'], ['did', 'done'], ['cant', "couldn't be done"], ['back', 'crossed out']]) if (l[k]) story.push(`${what} ${l[k].at ?? ''} ${l[k].name || l[k].by || ''}`.trim()); if (l.ask && !l.ok) story.push(`waiting for a yes (${l.ask})`); if (l.check) story.push(l.check.no ? 'whoever sent it said no to the change' : 'whoever sent it hasn\'t said yes to the change yet');
    return { at: [l.at, l.changed?.at, l.back?.at, l.did?.at, ...Object.values(x.days || {})].filter(Boolean).sort().at(-1) || '', say: `${n} ${x.id}${x.period === undefined ? '' : ` [${x.period}]`}: ${keys(r).filter(k => full(x[k])).map(k => `${k} ${long4(word(r, k, x[k], l.words))}`).join(', ')}${x.step ? `, step ${x.step} ${x.days?.[x.step] || ''}` : ''}${r.price && worth(x, d, r) !== null ? `, comes to ${(worth(x, d, r) / 100).toFixed(2)}${x.why4 === 'told' ? ' (they put that in)' : ''}` : ''}. ${story.join('; ')}` }; })).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at));
  console.log(items.slice(0, 40).map(x => x.say).join('\n') + (items.length > 40 ? `\nand ${items.length - 40} more` : '') + (page4 ? `\nand ${page4} from \`blank\`, as they were` : '')); for (const [n, l] of Object.entries(app.lists || {})) console.log(`${n}: ${all(n).filter(x => !x.gone).slice(0, 40).map(x => x[Object.keys(l.boxes)[0]]).join(', ')}`);
  console.log(`settings: ${JSON.stringify(d.settings || {})}\nthey've answered: ${Object.keys(d.sure || {}).join(', ') || 'none yet'}${Object.values(book.rules || {}).map(r => `\n"${r.why}": ${{ fine: 'always fine', no: 'always no', ask: 'ask each time' }[r.is] || r.is}`).join('')}${(d.learned || []).map(l => `\nlearned: ${l.say}`).join('')}\n\n===== What they see now`);
  const was4 = {}; for (const p of real.each) { const x = await p.in(); console.log(`- ${p.name}: ${flat4(await x.look('/') ?? 'no Chrome or Edge here').slice(0, 900)}`); const all = (await x.reach('/'))?.lines; if (all) was4[p.name] = all; } await shut(null);
  fs.writeFileSync(snap4, JSON.stringify(was4)); console.log('\nThat\'s everything there is to know, so look nothing else up. Now one command: change app.mjs, add the line to moments.md and its check to moments.check.mjs, and run it. It tries your change on all of this and says what\'s different on their screens.');
}
export const must = (ok, why) => { if (!ok) throw Object.assign(new Error(why || 'this wasn\'t true'), { plain: !why }); };
const paths = () => `The starter has ${app.records ? `/record/ and one of ${['add', 'change', 'back', 'wrong', 'sorted', 'yes', 'no', 'done', 'take', 'did', 'cant', 'undo', 'in (passes it)', 'ok (their yes to changed words, with yes: true)', 'words', 'move (with to)', 'every', 'pass (not this time)'].join(', ')}, all with record and id; ` : ''}${app.period ? '/period/next; /period/closes with id, day and time; ' : ''}/list/add; /list/change; /settings; /people/add. The rest are the ones in your own api()`;
// What the clock on the wall says where the app is used, as a moment.
const wall4 = w => { const u = Date.parse((w.length < 17 ? w + ':00' : w) + 'Z'), there = Date.parse(new Date(u).toLocaleString('sv-SE', { timeZone: app.zone || here() }).replace(' ', 'T') + 'Z'); return u - (there - u); };
// Each thing a person does has to work, unless it's inside refused(...) or asks(...).
const OF = Symbol('of'), KEY = Symbol('key'), flat4 = s => String(s ?? '').replace(/\s+/g, ' ').replace(/[’‘]/g, "'"), loose4 = s => flat4(s).replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d)\.00(?!\d)/g, '$1').replace(/ /g, '');
const worked = r => { must(r.ok, r.status === 404 && r.body?.why === 'Not found' ? `there's no such thing here. ${paths()}` : `should have worked, but it said: ${r.body?.why}`); return r; };
const pic4 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';      // any words for a photo box send this one
function verbs(ask, data, sent4) {
  const doing = (path, body, back = r => r.body) => { const raw = ask('POST', path, body), p = raw.then(r => back(worked(r))); p.raw = raw; p.catch(() => {}); return p; };
  const of = x => x?.[OF] ?? Object.entries({ ...app.records, ...app.lists }).find(([n, l]) => (data()[n]?.all ?? data()[n] ?? []).some(y => y.id === x?.id && Object.keys(l.boxes).every(k => JSON.stringify(y[k]) === JSON.stringify(x[k]))))?.[0] ?? must(false, 'give it one that add() gave back, or one from t.data()');
  const now = x => (data()[of(x)].all ?? data()[of(x)]).find(y => y.id === x.id), list = n => !Object.hasOwn(app.records || {}, n), empty = b => Object.fromEntries(Object.entries(b).filter(([, k]) => k[1] === 'tick' || String(k[1] ?? '').endsWith('?') || k[2] === '?').map(([k, x]) => [k, x[1] === 'tick' ? false : '']));
  // In a box to pick from: the one add() gave back, somebody's name, or the words on the list, like a person would.
  const pick4 = (box, v) => { if (!box || typeof (box[1] ?? 'text') === 'string' || v == null || v === '') return v; if (typeof v === 'object') return v.id ?? v; if (typeof v !== 'string') return v;
    let l; try { l = (typeof box[1] === 'function' ? box[1]({ ...data(), today: ask.today4?.() ?? '2027-01-11', time: '10:00' }, data().people?.find(p => p.role === 'owner') || null) : box[1]).map(x => Array.isArray(x) ? x : [x, x]); } catch { return v; } const low = v.toLowerCase(), like = f => l.filter(([, w]) => f(String(w).toLowerCase()));
    return l.some(([x]) => String(x) === v) ? v : (like(w => w === low)[0] ?? (l => l.length === 1 ? l[0] : null)(like(w => w.startsWith(low))))?.[0] ?? v; };
  const typed4 = (boxes, b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, /^rows\??$/.test(boxes?.[k]?.[1]) && Array.isArray(v) ? v.map(y => typed4(boxes[k][2], y)) : typeof (boxes?.[k]?.[1] ?? 'text') !== 'string' ? pick4(boxes[k], v) : typeof v === 'number' && /^money/.test(boxes?.[k]?.[1]) ? (v / 100).toFixed(2) : /^photo/.test(boxes?.[k]?.[1]) && v && !/^(data:|\/api)/.test(v) ? pic4 : v]));     // a number is pence, like everywhere in app.mjs. '12.50' is what they'd type
  const one = (path, x, more) => doing('/record/' + path, { record: of(x), id: x.id, ...(sent4.includes(x[KEY]) ? { key: x[KEY] } : {}), ...more });
  // A yes to the owner's change of somebody's own words, or to something that waits for one.
  const yes4 = (x, yes, more) => { const l = now(x)?.log; return l?.check && !(l.ask && !l.ok) ? one('ok', x, { yes }) : one(yes ? 'yes' : 'no', x, more); };
  Object.assign(ask, {
    add: (n, boxes = {}) => { const l = app.records?.[n] || app.lists?.[n] || must(false, `there's no ${n} in app.mjs`); return doing(list(n) ? '/list/add' : '/record/add', { [list(n) ? 'list' : 'record']: n, ...(list(n) ? empty(l.boxes) : {}), ...(({ whose, ...b }) => ({ ...typed4(l.boxes, 'whose' in l.boxes ? boxes : b), ...(whose && !('whose' in l.boxes) ? { whose4: data().people?.find(p => p.name === whose)?.id ?? must(false, `there's nobody called ${whose}`) } : {}) }))(boxes) }, r => ({ ...(data()[n].all ?? data()[n]).at(-1), [OF]: n, [KEY]: r.body.key })); },
    change: (x, more = {}) => { const n = of(x), y = now(x), l = app.records?.[n] || app.lists[n]; return doing(list(n) ? '/list/change' : '/record/change', { [list(n) ? 'list' : 'record']: n, id: x.id, ...(sent4.includes(x[KEY]) ? { key: x[KEY] } : {}), ...typed4(l.boxes, { ...Object.fromEntries(Object.keys(l.boxes).map(k => [k, y[k] ?? ''])), ...more }) }); },
    next: (x, more) => one('step', x, { from: now(x).step, ...more }), back: x => one('back', x), take: (x, more) => one('take', x, more), seen: x => one('seen', x), drop: x => one('drop', x), did: x => one('did', x), cant: (x, why = 'It rained') => one('cant', x, { why }), undo: x => one(now(x)?.log.pressed?.at(-1)?.was ? 'unpress' : 'undo', x), pay: (x, pence, more) => one('pay', x, { ...(pence === undefined ? {} : { pence: typeof pence === 'number' ? (pence / 100).toFixed(2) : pence }), ...more }),
    finish: (n = Object.keys(app.records || {}).find(n => app.records[n].sealed)) => doing('/sealed', { record: n, how: 'done' }), note: (x, words, mine = false) => doing(list(of(x)) ? '/list/note' : '/record/note', { [list(of(x)) ? 'list' : 'record']: of(x), id: x.id, words, ...(mine ? { mine: true } : {}) }),
    agree: x => yes4(x, true), decline: (x, why = '') => yes4(x, false, { why }), press: (x, button, boxes) => typeof x === 'string' ? doing('/do', { button: x, ...typed4(app.buttons?.[x]?.[2]?.boxes, button || {}) }) : doing('/do', { record: of(x), id: x.id, ...(sent4.includes(x[KEY]) ? { key: x[KEY] } : {}), button, ...typed4(app.records[of(x)].buttons?.[button]?.[2]?.boxes, boxes || {}) }), set: s => doing('/settings', typed4(app.settings, s)), nextRound: (day = '', time = '') => doing('/period/next', { day, time }),
    really: (x, pence, rule) => { const put = one('figure', x, { pence: typeof pence === 'number' ? (pence / 100).toFixed(2) : pence }), all = (async () => { await put; const f = (await ask.me()).guess?.fits || [], i = rule ? f.findIndex(s => s.includes(rule)) : -1; must(!rule || i >= 0, `it didn't offer "${rule}". It offered: ${f.join(' / ') || 'nothing'}`); if (f.length) await doing('/learn', { i }); })(); all.raw = put.raw; all.catch(() => {}); return all; },      // so refused(...) can be round it too
    sees: async (...words) => { const v = await ask.look('/'), sent = ((await ask.me())?.sent || []).map(x => Object.values(x).filter(v => typeof v === 'string').join(' ')).join(' '), first = flat4(v == null ? JSON.stringify(await ask.me()) : `${sent} ${v} ${ask.inside}`), t = v == null || words.every(w => first.includes(flat4(w))) ? first : `${first} ${flat4((await ask.reach('/'))?.words)}`; for (const w of words) must(t.includes(flat4(w)) || loose4(t).includes(loose4(w)), `"${w}" isn't anywhere they can get to. Their first page says: ${flat4(v ?? t).slice(0, 700)}`); },
    never: async (...words) => { const t = flat4(`${JSON.stringify(await ask.me())} ${(await ask.look('/')) ?? ''} ${ask.inside ?? ''}`); for (const w of words) must(!t.includes(flat4(w)), `"${w}" is sent to them: ...${t.slice(Math.max(0, t.indexOf(flat4(w)) - 80), t.indexOf(flat4(w)) + 60)}...`); },
  });
  return ask;
}
export const yes = async r => { r = await r; if (r?.ok === undefined) return r; must(r.ok, r.status === 404 && r.body?.why === 'Not found' ? `there's no such path. ${paths()}` : `should have worked, but it said: ${r.body?.why}`); return r.body; };
export const refused = async r => { r = await (r?.raw ?? r); must(!r.ok && r.status < 500, r.ok ? 'should have been refused, but it went through' + (r.kept || '') : 'it broke instead of saying why'); return r.body.why; };

export const asks = async r => { r = await (r?.raw ?? r); must(r.status === 409, r.ok ? 'should have asked first, but it went straight through' + (r.kept || '') : `should have asked first, but it said: ${r.body?.why}`); return r.body.why; };

function play() {
  let text = null, last = '', now = wall4('2027-01-11T10:00'); const files = {};
  const box = { load: () => text, save: t => { text = t; }, keep: (id, type, bytes) => { files[id] = { type, bytes }; }, file: id => files[id] };
  let answer = run(app, box, () => now), turn = Promise.resolve();   // what's sent goes in in the order it was sent, even while a screen is being looked at
  return {
    // const sam = await t.as('Sam') or t.as('owner'): that person, signed in. t.as('Ana', 'staff') adds Ana first if she's new
    async as(whom, role, own) {
      if (!Array.isArray(answer.data().people)) return this.person();   // only one person uses it: no codes
      const p = this.person(), find = () => (answer.data().people || []).find(x => !x.gone && (x.name === whom || (!role && x.role === whom)));
      if (!find() && role) await yes((await this.as('owner'))('POST', '/people/add', { name: whom, role })); if (own) await yes((await this.as('owner'))('POST', '/people/change', { id: find().id, ...own }));
      const x = find() || must(false, `nobody called ${whom}. t.as('${whom}', 'their role') adds them`); await yes(p('POST', '/sign-in', { code: x.code })); return Object.assign(p, { id: x.id }); },
    // const cook = await t.shown('For the cook', 'Bea'): somebody the owner sent that one list to.
    async shown(list, name) { await yes((await this.as('owner'))('POST', '/people/looks', { list, name })); return this.as(name); },
    data: () => answer.data(), tries: () => answer.tries8(), last: () => last, when: () => new Date(now).toLocaleString('en-GB', { timeZone: app.zone || here(), weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    day: () => new Intl.DateTimeFormat('en-CA', { timeZone: app.zone || here() }).format(now), at(when) { if (/^\d{4}-\d\d-\d\d$/.test(when)) when += 'T10:00'; now = app.zone && /Z$/.test(when) ? Date.parse(when) : wall4(when.replace(/Z$/, '')); }, later(days) { now += days * 864e5; },
    copy(change) { const c = play(); let s = text; if (change && s) { const a = JSON.parse(s); change(a.data); s = JSON.stringify(a); } c.put(s, now); return c; }, put(t, n) { text = t; now = n; answer = run(app, box, () => now); },
    restart() { answer = run(app, box, () => now); },
    // const jo = t.person(); await jo('POST', '/book', { ... }) gives { ok, status, body, text }
    person() {
      let cookie = ''; const keys = [];
      const ask = async (method, path, body) => {
        const before = turn; let through; turn = new Promise(r => { through = r; });
        const send = async () => { await before; return answer(new Request('http://localhost/api' + path, { method, headers: { 'content-type': 'application/json', ...(cookie && { cookie }), ...(keys.length ? { 'x-sent': keys.join() } : {}) }, ...(method === 'GET' ? {} : { body: JSON.stringify(body || {}) }) })); };
        let r; try { r = await (method === 'GET' || own ? send() : button(answer, cookie, now, path, body, send)); } finally { through(); }
        for (const c of r.headers.getSetCookie()) cookie = c.split(';')[0];
        const t = last = await r.text(); let b; try { b = JSON.parse(t); if (b?.key) keys.push(b.key); } catch { b = t; }
        const boxes = path === '/record/change' ? app.records?.[body?.record]?.boxes || {} : {}, left = Object.keys(boxes).filter(k => !(k in body));
        return { ok: r.ok, status: r.status, body: b, text: t, kept: left.length ? `. A change keeps what it isn't sent, and this one didn't send ${left.map(k => boxes[k][1] === 'tick' ? `${k} (false unticks it)` : k).join(', ')}` : '' };
      };
      // await jo.look('/', 'Book', ['Name', 'Jo'], 'Save') opens the page as jo on a phone, taps, fills, takes a picture, and gives back the words on screen
      ask.me = async () => (await ask('GET', '/me')).body;
      const phone4 = () => cookie || (keys.length ? 'sent:' + keys.join() : '');
      ask.fill = names => reach(answer, phone4(), now, ['/'], filled(names));
      ask.reach = where => reach(answer, phone4(), now, where ? [where] : pages.map(f => f === 'index.html' ? '/' : '/' + f));
      ask.look = async (where, ...steps) => { const seen = await look(answer, phone4(), now, where, steps); ask.inside = steps.inside ?? ''; last = seen?.replace(/\s+/g, ' ') ?? last; return seen; };
      return (ask.today4 = () => new Date(now).toLocaleDateString('en-CA', { timeZone: app.zone || here() }), verbs)(ask, () => answer.data(), keys);
    },
  };
}
