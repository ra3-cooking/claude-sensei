// Ready-made parts for every page. Yours to use, no need to read: see kit/README.md.
export const $ = (q, from = document) => from.querySelector(q);
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const day = (d, how = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => d ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, how) : '';
export const date = day;
let land = { sign: '£', tongue: 'en-GB' };      // how money and dates are written where the app is used: the app says
export const cash = (n, sign = land.sign) => { const [a, b] = Math.abs(n).toFixed(2).split('.'), v = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b === '00' ? '' : '.' + b); return (n < 0 ? '-' : '') + (sign[0] === ' ' ? v + sign : sign + v); };

export const nice = d => d ? new Date(d + 'T12:00:00Z').toLocaleDateString(land.tongue, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '') : '', apart = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
export const money = (pence, sign) => cash(pence / 100, sign);
export const clock = t => { const [H, M] = String(t).split(':').map(Number); return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''}${H < 12 ? 'am' : 'pm'}`; };
export const later = (d, n = 1) => new Date(Date.parse(d + 'T12:00:00Z') + Math.round(n) * 864e5).toISOString().slice(0, 10);
export const weekday = d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(d + 'T12:00:00Z').getUTCDay()];
export const month = m => new Date(m.slice(0, 7) + '-15T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
export const sum = (list, f = x => x) => list.reduce((n, x) => n + f(x), 0);
const an = s => (/^(hour|heir|honest)/i.test(s) || (/^[aeiou]/i.test(s) && !/^(uni|use|euro|one)/i.test(s)) ? 'an ' : 'a ') + s;
const plural = s => /^[^(]*\S \(/.test(s) ? s.replace(/^[^(]*\S/, w => plural(w)) : / (off|out|up|down|in|on|for|of|to|with|from|at)\b/i.test(s) ? s.replace(/^(\S+)/, w => plural(w)) : /child$/i.test(s) ? s + 'ren' : /person$/i.test(s) ? s.slice(0, -6) + 'people' : /(^|[^u])man$/i.test(s) ? s.slice(0, -2) + 'en' : /(shelf|half|loaf|leaf|calf|knife|life|wife)$/i.test(s) ? s.replace(/fe?$/, 'ves') : /(s|x|z|ch|sh)$/i.test(s) ? s + 'es' : /[^aeiou]y$/i.test(s) ? s.slice(0, -1) + 'ies' : s + 's';
export const many = (n, one, more = plural(one)) => `${n} ${n === 1 ? one : more}`;

// Bits of page to put in what you draw. Text that's been through h() already comes out right too.
const named = { amp: '&', lt: '<', gt: '>', quot: '"', pound: '£', middot: '·' };
const plain = s => String(s ?? '').replace(/&(?:#(38|60|62|34|39)|(amp|lt|gt|quot|pound|middot));/g, (_, n, w) => w ? named[w] : String.fromCharCode(n));
export const act = (path, body, label, sure = '', look = 'quiet') => `<button class="${look}" data-do="${path}" data-body="${h(JSON.stringify(body))}"${sure && ` data-sure="${h(plain(sure))}"`}>${h(plain(label))}</button>`;
export const copy = (text, label = 'Copy') => `<button type="button" class="quiet" data-copy="${h(plain(text))}">${h(plain(label))}</button>`;
const safe = s => h(plain(s)), more = o => Object.entries(o).map(([k, v]) => v === true ? ` ${k}` : v === false || v == null ? '' : ` ${k}="${safe(v)}"`).join('');
const kinds = { number: 'type="number" inputmode="numeric"', number0: 'type="number" inputmode="numeric"', money: 'inputmode="decimal"', part: 'inputmode="decimal"', phone: 'type="tel"', email: 'type="email"', date: 'type="date"', time: 'type="time"', when: 'type="datetime-local"', hidden: 'type="hidden"' };
// A labelled box. kind: text, number, money (now is in pence), phone, date, time, when, long, tick, hidden
export const box = (label, name, kind = 'text', now = '', rest = {}) => {
  kind = String(kind || 'text').replace(/\?$/, '');      // 'money?' is a money box that can stay empty
  const v = now ?? '', at = `name="${name}"${more(rest)}`;
  if (kind === 'hidden') return `<input type="hidden" ${at} value="${safe(v)}">`;
  if (kind === 'tick') return `<label><input type="checkbox" ${at}${v ? ' checked' : ''}>${safe(label)}</label>`;
  if (kind === 'photo') return `<label class="photo">${safe(label)}<input type="file" accept="image/*"><input class="pic4" readonly tabindex="-1" aria-hidden="true" ${at} value="${safe(v)}"><img alt="" hidden></label>`;
  if (kind === 'long') return `<label>${safe(label)}<textarea rows="4" ${at}>${safe(v)}</textarea></label>`;
  return `<label>${safe(label)}<input ${kinds[kind] || ''} autocomplete="off" ${at} value="${kind === 'money' && v !== '' && !/[.]/.test(v) ? (v / 100).toFixed(2).replace(/\.00$/, '') : safe(v)}"></label>`;
};
// A list to choose from: ['Tea', 'Milk'], or [[3, 'Onions'], [7, 'Beans']]
export const pick = (label, name, list, now = '', first = 'Choose...') => `<label>${safe(label)}<select name="${name}">${first === false ? '' : `<option value="">${safe(first)}</option>`}${list.map(x => Array.isArray(x) ? x : [x, x]).map(([v, t]) => `<option value="${safe(v)}"${String(v) === String(now ?? '') ? ' selected' : ''}>${safe(t)}</option>`).join('')}</select></label>`;
const flat = x => [x].flat(9).filter(y => y || y === 0).join('');   // pieces can come as a list
// boxes: words from box() and pick(), or { rent: ['Shelf rent', 'money?', 800] }
export const form = (path, inside, button, body = {}, done = '', sure = '') => (inside = inside && typeof inside === 'object' && !Array.isArray(inside) ? Object.entries(inside).map(([k, b]) => { const [l, kind, now] = [].concat(b).length > 1 ? b : [b]; return Array.isArray(kind) ? pick(l, k, kind, now) : box(l, k, kind, now); }) : inside, `<form class="card" data-do="${path}" data-body="${h(JSON.stringify(body))}"${done && ` data-done="${safe(done)}"`}${sure && ` data-sure="${safe(sure)}"`}>${flat(inside)}<button>${safe(button)}</button></form>`);
export const row = (title, small = '', right = '') => `<div class="card row"><div><b>${safe(title)}</b>${small && `<div class="small">${safe(small)}</div>`}</div>${flat(right)}</div>`;
export const fold = (title, inside) => !flat(inside).trim() ? '' : `<details class="card"><summary>${safe(title)}</summary>${flat(inside)}</details>`;
export const warn = (text, inside = '') => `<div class="card warn"><b>${safe(text)}</b>${flat(inside)}</div>`;
export const btns = (...all) => `<div class="btns">${flat(all)}</div>`;
export const all = (list, one, none = '') => list.map(one).join('') || (none && `<p>${safe(none)}</p>`);
export const tab = list => Object.hasOwn(list, location.hash.slice(1)) ? location.hash.slice(1) : Object.keys(list)[0];
// Photos: made small enough on the phone before they're sent, and shown wherever the words would be.
const small4 = async f => { const b = await createImageBitmap(f), n = Math.min(1, 1600 / Math.max(b.width, b.height)), c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * n), height: Math.round(b.height * n) }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); let q = .85, s; do { s = c.toDataURL('image/jpeg', q); q -= .15; } while (s.length > 1.8e6 && q > .2); return s; };
const shown4 = x => { const i = x.nextElementSibling; i.hidden = !x.value; if (x.value) i.src = x.value; };
const pics = html => html.split(/(<[^>]*>)/).map(x => x[0] === '<' ? x : x.replace(/(^|\s)(\/api\/file\/[a-z0-9]{24})(?=[\s.,]|$)/g, '$1<a href="$2" target="_blank"><img class="pic" src="$2" alt="Photo" loading="lazy"></a>')).join('');
let last;   // the last tab is where things are changed
export const tabs = list => (last = Object.entries(list).at(-1), `<nav>${Object.entries(list).map(([k, l]) => `<button type="button" data-tab="${k}" class="${tab(list) === k ? 'on' : ''}">${h(l)}</button>`).join('')}</nav>`);
// What whoever runs it can change: the settings and lists named in app.mjs. setup(d) draws them all, setup(d, 'settings') or setup(d, 'plots') just that one.
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const field = (b, v) => b[4] ? `<div data-when="${h(JSON.stringify(b[4]))}">${field(b.slice(0, 4), v)}</div>` : plain4(b, v);
// Several on one, each with their own boxes: a line each, and a button for another.
const row7 = (k, s, y, i) => { const at = s.each ? y.of : i, in7 = `${k}.${at}`; return `<div class="row7"${s.each ? ` data-of="${safe(y.of)}" data-line="${h(JSON.stringify(y))}"` : ''}>${s.each ? `<b>${h(y.name)}</b>` : ''}${s.boxes.map(([c, l, kind, blank]) => { const b = plain4([`${in7}.${c}`, l, kind, blank], y[c]); const w = y.when && c in y.when ? y.when[c] : s.when?.[c]; return w === false ? '' : w ? `<div data-when="${h(JSON.stringify(w))}" data-in="${h(in7)}">${b}</div>` : b; }).join('')}</div>`; };
const rows7 = (k, label, s, v) => { if (s.each) { const have = Array.isArray(v) ? v : [], fits = s.lines.length && (!have.length || have.some(y => s.lines.some(l => String(l.of) === String(y.of)))), l = fits ? s.lines.map(l => ({ ...have.find(y => String(y.of) === String(l.of)), ...l })) : have; return l.length ? `<fieldset class="rows" data-rows="${k}"><legend>${safe(label)}</legend>${l.map(y => row7(k, s, y)).join('')}</fieldset>` : ''; }
  const l = Array.isArray(v) && v.length ? v : [{}]; return `<fieldset class="rows" data-rows="${k}" data-n="${l.length}"><legend>${safe(label)}</legend>${l.map((y, i) => row7(k, s, y, i)).join('')}<button type="button" class="quiet" data-more="${h(row7(k, s, {}, '§'))}">Another ${safe(s.one)}</button></fieldset>`; };
const more7 = f => { const l = f.querySelectorAll('.row7'), n = l.length; l[n - 1].insertAdjacentHTML('afterend', f.querySelector('[data-more]').dataset.more.replaceAll('§', n)); const form = f.closest('form'); if (form) whens(form); return l[n - 1].nextElementSibling; };
const less7 = f => { for (const s of f.querySelectorAll('.rows')) [...s.querySelectorAll('.row7')].slice(Number(s.dataset.n)).forEach(x => x.remove()); };
const plain4 = ([k, label, kind, blank], v) => /^rows/.test(kind) && typeof kind === 'string' ? rows7(k, label, blank, v) : typeof kind === 'string' ? box(label, k, kind.replace('?', ''), v) : pick(label, k, kind, v ?? (blank === '?' ? '' : blank), blank === '?' ? 'None' : blank !== undefined && blank !== null && blank !== '' ? false : 'Choose...');
const told = ([, label, kind, s], v, words) => v === '' || v == null ? '' : Array.isArray(v) ? words ?? v.map(y => { const [a, ...b] = [s.each && y.name, ...s.boxes.map(b => told(b, y[b[0]]))].filter(Boolean); return b.length ? `${a}: ${b.join(', ')}` : a; }).join('. ') : typeof kind !== 'string' ? words ?? kind.find(c => String(c[0]) === String(v))?.[1] ?? '' : /^money/.test(kind) ? money(v) : /^date/.test(kind) ? day(v) : /^time/.test(kind) ? clock(v) : /^tick/.test(kind) ? v ? label : '' : String(v);
// Most people have their list typed somewhere already, so a whole one can be pasted in. What's chosen above it goes for all of them.
const paste = l => { const typed = l.boxes.filter(b => typeof b[2] === 'string' && !/^(tick|photo|rows)/.test(b[2])); return typed.length ? fold('Paste in a whole list', form('/list/many', l.boxes.filter(b => !typed.includes(b)).map(b => field(b)).join('') + box(typed.length > 1 ? `One on each line, with | between: ${typed.map(b => b[1]).join(' | ')}. From a spreadsheet, just paste. Or 1 to 28 for that many.` : 'One on each line, or 1 to 28 for that many', 'lines', 'long'), 'Add them all', { list: l.name })) : ''; };
const kept = d => { const some = Object.entries(d.records || {}).filter(([, r]) => r.all.length); return d.role === 'owner' && some.length ? `<div data-all>${fold('Everything ever written down', some.map(([name, r]) => `<h3>${h(r.many || cap(plural(r.one)))}</h3>${log(d, name)}`).join(''))}</div>` : ''; };
export const setup = (d, ...which) => {
  const s = d.setup || { settings: [], lists: [] }, want = k => !which.length || which.includes(k);
  const mine = s.settings.filter(b => b[0] === 'myname'), rest = s.settings.filter(b => b[0] !== 'myname' && b[4] !== 'ask'), asks = s.settings.filter(b => b[4] === 'ask'), save = x => x.length ? form('/settings', x.map(b => field(b.slice(0, 3), b[3])), 'Save') : '';
  return (want('settings') ? save(rest) + (asks.length ? fold('How you do things', save(asks)) : '') + save(mine) : '')
    + s.lists.filter(l => want(l.name)).map(l => {
      const name = x => [l.number && `${l.number} ${x.id}`, ...l.boxes.filter(b => !/^photo/.test(b[2])).map(b => told(b, x[b[0]]))].filter(Boolean).join(' · ').slice(0, 90), it = x => ({ list: l.name, id: x.id });
      return `<h3>${h(l.many || cap(plural(l.one)))}</h3>` + all(l.items, x => fold([name(x), ...l.boxes.filter(b => /^photo/.test(b[2])).map(b => x[b[0]])].filter(Boolean).join(' '), (p => p ? `<p>${copy(link(p), 'Copy their link')}</p>` : '')(d.people?.find(p => !p.gone && p.id === x[d.ways?.find(w => w.list === l.name)?.box])) + form('/list/change', l.boxes.map(b => field(b, x[b[0]])).join(''), 'Save', it(x)) + noted5(x, it(x))
        + act('/list/remove', it(x), l.stop ? 'Stop' : 'Remove', `${l.stop ? 'Stop' : 'Remove'} ${name(x)}? You can bring it back.`)), 'None yet.')
        + fold(`Add ${an(l.one)}`, form('/list/add', l.boxes.map(b => field(b)).join(''), 'Add', { list: l.name }) + paste(l))
        + (l.gone.length ? fold(`${l.stop || 'Removed'} (${l.gone.length})`, l.gone.map(x => row(name(x), '', btns(act('/list/back', it(x), 'Bring back'), act('/list/delete', it(x), 'Delete', `Delete ${name(x)} for good? What was written down about it stays in the list.`)))).join('')) : '');
    }).join('') + (which.length ? '' : known4(d) + settled4(d) + kept(d));
};
// What people write down: the records named in app.mjs.
const when = at => { const [d, t] = at.split(' '); return `${day(d, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clock(t)}`; }, signed = l => [l.name, l.put && `put in by ${l.put}`, when(l.at)].filter(Boolean).join(', ');
const by5 = l => `${l.name ? 'by ' : ''}${h(signed(l))}`;
// write(d, 'visits', { day: d.today }) is the form for a new one, with what's already filled in. Boxes named in `set` are sent without showing.
const ring5 = r => !r ? '' : `<div class="card warn ring"><b>${h(r[1] ? r[0].replace(`: ${r[1]}`, '') : r[0])}</b>${r[1] ? `<a class="big" href="tel:${h(r[1].replace(/[^\d+]/g, ''))}">${h(r[1])}</a>` : ''}</div>`;
// What somebody without a code sent in from this phone: they can see what's happening with it, and take it off again.
const theirs4 = (d, name) => (d.sent || []).filter(x => x.record === name).reverse().slice(0, 5).map(x => `<div class="card"><b class="big">${h(x.now)}</b>${x.for ? `<div>For ${h(x.for)}</div>` : ''}<div>${h(x.what)}</div>${ring5(x.ring)}<div class="small">You sent it ${h(when(x.at))}.${x.next ? ' This page shows what happens next.' : ''}</div>${x.is ? fold('Change it', x.own ? form('/record/change', plus5('/record/change', { record: name, key: x.key }, d.records[name].boxes).map(b => field(b, x.is[b[0]])).join(''), 'Save', { record: name, key: x.key }) : write({ ...d, sent: [] }, name, x.is, 'Save')) : ''}${btns(...pressed4(x.buttons, { record: name, key: x.key }))}${x.check ? `<div class="card"><b>It was changed a little. Is it still right?</b><span class="long">${h(x.check)}</span>${btns(act('/record/ok', { record: name, key: x.key, yes: true }, 'Yes, that\'s right', '', 'main'), act('/record/ok', { record: name, key: x.key, yes: false }, 'No'))}</div>` : ''}${x.off ? act('/record/back', { record: name, key: x.key }, 'It\'s not needed any more', 'Take it off?') : ''}</div>`).join('');
// A long form shows what has to be filled in and one way to reach them, and folds the rest away under it.
const reachy = b => typeof b[2] === 'string' && (/^(phone|email|address)/.test(b[2]) || /\b(phone|mobile|e-?mail)\b/i.test(b[1]));
// Forms with boxes that depend on others: which ones are asked now, as the app itself worked it out from what's in the form so far.
const late5 = new Map(), lives = new Set();
const plus5 = (path, body, boxes) => { const l = late5.get(path + JSON.stringify(body)); if (!l) return boxes; const out = boxes.map(b => l.find(x => x[0] === b[0]) || b).filter(b => b[4] || l.includes(b)); l.forEach((x, i) => { if (!out.includes(x)) out.splice(i ? out.indexOf(l[i - 1]) + 1 : 0, 0, x); }); return out; };
const given5 = f => { const body = JSON.parse(f.dataset.body || '{}'), at = x => { const m = x.name.match(/^([^.]+)\.([^.]+)\.([^.]+)$/); if (!m) return [body, x.name]; const of = x.closest('.row7')?.dataset.of; return [((lines[m[1]] ??= {})[m[2]] ??= of === undefined ? {} : { of }), m[3]]; }, lines = {};
  for (const x of f.elements) if (x.name && !x.disabled) {
    if (x.type === 'checkbox') { if (x.hasAttribute('value')) { body[x.name] ??= []; if (x.checked) body[x.name].push(x.value); } else { const [o, k] = at(x); o[k] = x.checked; } }
    else if (x.type === 'radio') { if (x.checked) body[x.name] = x.value; }
    else { const [o, k] = at(x); o[k] = x.type === 'number' ? (x.value === '' ? null : Number(x.value)) : x.value.trim(); }
  }
  for (const k in lines) body[k] = Object.values(lines[k]);
  return body; };
async function ask5(f, again) { if (!/^\/record\/(add|change)$/.test(f.dataset.do)) return; const body = given5(f), key = f.dataset.do + f.dataset.body, mark = ask5.now = {}; if (!lives.has(body.record)) return; delete body.photo;
  try { const r = await post('/record/asked', body, press()), b = r.ok && (await r.json()).boxes; if (!b || mark !== ask5.now || JSON.stringify(late5.get(key)) === JSON.stringify(b)) return; late5.set(key, b); await again(); } catch { /* no signal: the picks alone decide */ } }
const brief = (boxes, now) => { if (boxes.length <= 5) return boxes.map(b => field(b, now[b[0]])).join(''); const first = boxes.find(reachy), may = b => (typeof b[2] === 'string' ? b[2].endsWith('?') && !/^rows/.test(b[2]) : b[3] === '?' || b[3] === 'any') && b !== first && !b[4] && !b[5] && !/^money/.test(b[2]) && !/\bname\b/i.test(b[1]) && !now[b[0]], tick = b => b[2] === 'tick' && !now[b[0]];
  const left = boxes.filter(b => !may(b)).length > 5 ? b => may(b) || tick(b) : may, some = boxes.filter(left); return boxes.filter(b => !left(b)).map(b => field(b, now[b[0]])).join('') + (some.length > 1 ? `<details><summary>More, if you like (${some.length})</summary>${some.map(b => field(b, now[b[0]])).join('')}</details>` : some.map(b => field(b, now[b[0]])).join('')); };
// Copied in from a notebook: the day it really was, for the owner, in the first two weeks
const since8 = (d, r, at = '') => d.early && !r.boxes.some(b => b[2] === 'date') ? fold(at ? 'It was another day' : 'From before today?', box('Which day was it?', 'before8', 'date', at)) : '';
export const write = (d, name, now = {}, button = '', set = {}) => { const r = d.records?.[name], P = d.period?.of.includes(name) && d.period, goes = P && P.list.find(p => p.id === P.open), one4 = P?.once && !P.boss && r?.boxes.find(b => b[0] === P.once), theirs = one4 && Array.isArray(one4[2]) ? one4[2] : null, left = theirs?.filter(([v]) => !r.all.some(x => x.period === P.open && !x.log.back && !x.log.cant && String(x[P.once]) === String(v)));
  if (P?.shut && r?.add) return `<p>${h(P.shut)}</p>`; if (r?.gone && r.add) return `<div class="card">${h(r.gone)}</div>`;
  if (theirs?.length && !left.length) return '';      // they've all answered this time: what they said is there to change
  if (theirs?.length === 1) set = { [P.once]: theirs[0][0], ...set };
  if (r?.single && d.role && d.role !== 'owner') { const b = typeof r.single === 'string' && r.boxes.find(b => b[0] === r.single), there = v => r.all.some(x => !x.log.back && !x.log.cant && (r.single === true || String(x[r.single]) === String(v))), left = b && Array.isArray(b[2]) ? b[2].filter(([v]) => !there(v)) : null; if (left ? !left.length && b[2].length : r.single === true && there()) return ''; if (left?.length === 1) set = { [r.single]: left[0][0], ...set }; else if (left) { d = { ...d, records: { ...d.records, [name]: { ...r, single: false, boxes: r.boxes.map(z => z === b ? [b[0], b[1], left, ...b.slice(3)] : z) } } }; return write(d, name, now, button, set); } }
  const none = r?.boxes.find(b => Array.isArray(b[2]) && !b[2].length && !b[3] && !(b[0] in set));
  if (r?.add && none && d.role && d.role !== 'owner') return d.top?.length ? '' : '<div class="card">Nothing here is yours yet. Whoever runs it can put that right: tell them you\'ve opened it.</div>';
  if (r?.add && none) return `<div class="card">Before the first ${h(r.one)}, there has to be something to pick under "${h(none[1])}".${d.role === 'owner' && last && location.hash.slice(1) !== last[0] ? ` <button type="button" class="quiet" data-tab="${last[0]}">Add it</button>` : d.role === 'owner' ? '' : ' Whoever runs it adds that.'}</div>`;
  return r?.add ? (d.role ? '' : theirs4(d, name)) + form('/record/add', brief(plus5('/record/add', { record: name, ...set }, r.boxes).filter(b => !(b[0] in set)), now) + (r.several ? box(r.several, 'several', 'number', 1) : '') + (r.whose ? pick('Whose is it?', 'whose4', r.whose, '', 'Mine') : '') + since8(d, r), button || `Save ${r.one}`, { record: name, ...set }) + (goes && (goes.closes || !P.boss) ? `<p class="small">This goes in for ${h(goes.name)}.${goes.closes ? ` It closes ${h(goes.closes)}.` : ''}</p>` : '') + (P?.pass && left?.length ? btns(...left.map(([v, t]) => act('/record/pass', { record: name, [P.once]: v }, left.length > 1 ? `${P.pass}: ${t}` : P.pass))) : '') : ''; };
// One round at a time, with the ones before and after a tap away: rounds(d, 'orders', (p, list) => sum(list, x => x.litres) + ' litres'). It says who hasn't answered, and shows the empty ones too.
const closes4 = (P, p) => { const when = `<label>Closes on<input type="date" name="day" value="${h(p.day || '')}"></label><label>At<input type="time" name="time" value="${h(p.time || '')}"></label>`; return (P.boss ? (P.hand && p.id === P.now ? fold(`Start ${P.list.find(q => q.id === P.now + 1)?.name || 'the next one'}`, form('/period/next', box('It closes on', 'day', 'date?') + box('At', 'time', 'time?'), 'Start it', { from: P.now })) : '') + (P.hand || p.closes ? fold(`${p.closes ? 'Change' : 'Say'} when ${p.name} closes`, form('/period/closes', when, 'Save', { id: p.id })) : '') : ''); };
const quiet4 = (P, name, p, quiet) => !quiet.length ? '' : P.boss ? fold(`No answer yet (${quiet.length}): ${quiet.map(([, t]) => t).join(', ')}`, quiet.map(([v, t]) => row(t, '', P.pass ? act('/record/pass', { record: name, [P.once]: v, period: p.id }, P.pass) : '')).join('')) : `<p>${h(quiet.length > 1 ? `No answer yet for ${quiet.map(([, t]) => t).join(', ')}.` : 'You haven\'t answered yet.')}</p>`;
// With steps, and rounds the owner starts or one answer each: this round's on the board, and what the ones before left in a fold each.
const turns4 = (d, name) => { const P = d.period, r = d.records[name], p = P.list.find(q => String(q.id) === String(P.now)) || P.list[0], this4 = x => x.period === undefined || [P.now, P.open].some(i => String(i) === String(x.period)); if (!p) return stages(d, name);
  const b = r.boxes.find(b => b[0] === P.by), quiet = b && Array.isArray(b[2]) && P.once ? b[2].filter(([v]) => !r.all.some(x => this4(x) && !x.log.back && String(x[P.by]) === String(v))) : [], ids = [...new Set(r.all.filter(x => !this4(x)).map(x => String(x.period)))].sort((a, b) => P.hand ? b - a : b.localeCompare(a)).slice(0, 24);
  const olds = ids.map(id => { const l = r.all.filter(x => String(x.period) === id); return fold(`${P.list.find(q => String(q.id) === id)?.name || `${P.one} ${id}`} (${l.length})`, stages(d, name, x => String(x.period) === id, true)); });
  return `<p class="big">${h(p.name)}</p>` + (p.closes ? `<p class="small">${p.closed ? 'Closed' : 'Closes'} ${h(p.closes)}</p>` : '') + stages(d, name, this4) + quiet4(P, name, p, quiet) + (olds.length > 2 ? fold(`The ones before (${olds.length})`, olds.join('')) : olds.join('')) + (name === P.of[0] ? closes4(P, p) : ''); };
export const rounds = (d, name, more = () => '', extra = () => '') => { const P = d.period, r = d.records?.[name]; if (!P || !r) return '';
  let id; try { id = sessionStorage.getItem('turn'); } catch {} const i = Math.max(0, [id, P.now].map(k => P.list.findIndex(p => String(p.id) === String(k))).find(n => n >= 0) ?? 0), p = P.list[i], go = (q, a = '', z = '') => q ? `<button type="button" class="quiet" data-turn="${h(q.id)}" aria-label="${h(q.name)}">${a}${h(q.name.replace(/ \d{4}$/, '').replace(/^Week of /, ''))}${z}</button>` : '<span></span>';
  const mine = r.all.filter(x => x.period === p.id), list = r.items.filter(x => x.period === p.id), b = r.boxes.find(b => b[0] === P.by), opts = b && Array.isArray(b[2]) ? b[2] : null, next = P.list[i + 1], here = mine.filter(x => !x.log.pass);
  const one = x => entry(d, name, x, extra(x) + btns(...[P.pass && P.once && x.log.can.change && p.id === P.open && act('/record/pass', { record: name, [P.once]: x[P.once] }, P.pass), x.log.can.move && next && act('/record/move', { record: name, id: x.id, to: next.id }, `Move to ${next.name}`), x.log.can.every && act('/record/every', { record: name, id: x.id }, x.log.every || x.log.from ? `Not every ${P.one} any more` : `Goes in every ${P.one}`)].filter(Boolean)));
  const of = v => here.filter(x => String(x[P.by]) === String(v)), quiet = opts && P.once ? opts.filter(([v]) => !mine.some(x => !x.log.back && String(x[P.by]) === String(v))) : [], said = mine.filter(x => x.log.pass && !x.log.back), title = x => x.log.words?.[P.by] || x[P.by];
  return `<div class="row"><span>${go(P.list[i - 1], '‹ ')}</span><b class="big">${h(p.name)}</b><span>${go(next, '', ' ›')}</span></div>` + (p.closes ? `<p class="small">${p.closed ? 'Closed' : 'Closes'} ${h(p.closes)}</p>` : '') + flat(more(p, list))
    + (opts && !P.once ? opts.map(([v, t]) => `<h3>${h(t)}</h3>${of(v).length ? of(v).map(one).join('') : '<p class="small">Nothing</p>'}`).join('') + here.filter(x => !opts.some(([v]) => String(v) === String(x[P.by]))).map(one).join('') : r.passes && P.boss ? [['Still to look at', here.filter(x => !x.log.passed && !x.log.back)], [`Passed`, here.filter(x => x.log.passed && !x.log.back)], ['Crossed out', here.filter(x => x.log.back)]].filter(([, l]) => l.length).map(([t, l]) => `<h3>${t} (${l.length})</h3>${all(l, one)}`).join('') || `<p class="small">Nothing for ${h(p.name)} yet.</p>` : all(here.sort((a, b) => !!a.log.back - !!b.log.back || b.log.at.localeCompare(a.log.at) || b.id - a.id), one, quiet.length ? '' : `Nothing for ${p.name} yet.`))
    + (said.length ? `<p><b>${h(P.pass)} (${said.length}):</b> ${said.map(x => h(title(x))).join(', ')}</p>` : '')
    + quiet4(P, name, p, quiet)
    + (name === P.of[0] ? closes4(P, p) : ''); };
// What happened to it: said to everybody who sees it, or kept to whoever runs it.
// A phone number or an email is there to be tapped.
const ring4 = (kind, v) => { const s = String(v), n = s.replace(/[^\d+]/g, ''); return /^phone/.test(kind) && n.length > 5 ? `<a href="tel:${h(n)}">${h(s)}</a>` : /^email/.test(kind) && /^\S+@\S+$/.test(s) ? `<a href="mailto:${h(s)}">${h(s)}</a>` : ''; };
// What's beside a row: a picture, a number to ring, or words, and never anything they typed as code.
const long6 = v => typeof v === 'string' && v.length > 30 && !v.startsWith('/api/file/'), row6 = y => long6(y[2]) ? row(y[0], [y[1], y[2]].filter(Boolean).join('. ')) : row(y[0], y[1] || '', side4(y[2]));      // a lot to say goes under the name, not beside it
const side4 = v => /^\/api\/file\/[a-z0-9]{24}$/.test(v ?? '') ? v : /^[+(]?\d[\d\s()-]{7,}$/.test(v ?? '') && !/^\d{4}-\d\d-\d\d$/.test(v) ? ring4('phone', v) : h(v);
const links = t => String(t ?? '').split(/(\bhttps?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/).map((u, i) => i % 2 ? `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(u.replace(/^https?:\/\/(www\.)?/, '').replace(/^(.{37}).{4,}$/, '$1...'))}</a>` : h(u)).join('');
// A note is for everybody or for nobody else: two buttons, so it's never the wrong one by accident.
const jot7 = (path, words, it, two) => { const f = form(path, box(words, 'words', 'long'), two ? 'Save it for everybody' : 'Save the note', it); return two ? f.replace(/<\/form>$/, '<button class="quiet" data-with=\'{"mine":true}\'>Save it just for me</button></form>') : f; };
const note4 = (d, it, l) => !l.can.note ? '' : jot7('/record/note', 'A note, like what happened to it', { record: it.record, id: it.id }, d.role === 'owner') + (l.notes || []).filter(n => n.off).map(n => act('/record/unnote', { record: it.record, id: it.id, n: n.n }, `Take off the note: ${n.words.slice(0, 30)}${n.words.length > 30 ? '...' : ''}`)).join('');
const says = (r, x) => r.boxes.map(b => [b, told(b, x[b[0]], x.log?.words?.[b[0]])]).filter(([b, v]) => v && !(b[3] === 'any' && x[b[0]] === 'any'));
// What it costs and what's been paid, where it's got to, and buttons of its own: `price`, `steps` and `buttons` on a record in app.mjs.
const cost4 = (r, c) => !r.pays ? `Comes to ${money(c.price)}` : !c.owed ? `${money(c.price)}, not due yet` : c.left ? `${money(c.left)} to pay${c.paid ? `, ${money(c.paid)} paid already` : ''}` : c.price ? `${money(c.price)}, paid` : 'Nothing to pay';
const pressed4 = (list, body) => (list || []).map(b => b.boxes ? fold(b.say, form('/do', b.boxes.map(x => field(x)).join(''), b.say, { ...body, button: b.k }, '', b.sure)) : act('/do', { ...body, button: b.k }, b.say, b.sure, b.main ? 'main' : 'quiet'));
const own4 = (r, name, x, part, n = 3) => { const l = x.log, it = { record: name, id: x.id, v: l.v }, i = (r.steps || []).findIndex(s => s.k === x.step), next = r.steps?.[i + 1], was = r.steps?.[i - 1], bs = pressed4(l.can.press, { record: name, id: x.id });
  const main = [l.can.step && next && act('/record/step', { record: name, id: x.id, from: x.step }, next.to, '', 'main'), l.can.pay && x.cash?.left && act('/record/pay', it, `Paid ${money(x.cash.left)}`), ...bs.filter(b => b.startsWith('<button'))].filter(Boolean);
  const less = [l.can.first && act('/record/first', it, l.can.first === 'off' ? 'Let it take its turn' : 'Put it at the top'), l.can.pay && x.cash?.left && form('/record/pay', { pence: ['Paid part of it. How much?', 'money'] }, 'Save', it), l.can.unpay && act('/record/unpay', it, 'Take the last payment off', 'Take it off?'), l.can.place && act('/record/place', it, 'Let them in anyway', 'Over the most?'), l.can.last && act('/record/step', { record: name, id: x.id, from: x.step, last: true }, `Skip to: ${r.steps.at(-1).name}`), l.can.unstep && was && act('/record/unstep', it, `Back to: ${was.name}`), l.can.figure && form('/record/figure', { pence: [r.pays ? 'The price should be' : 'It should come to', 'money'] }, 'Put it right', it)].filter(Boolean);
  if (part === 'now') return main.concat(bs.filter(b => !b.startsWith('<button')).map(b => b.replace('<details class="card">', '<details class="ask">'))).slice(0, n);
  const all4 = main.concat(bs.filter(b => !b.startsWith('<button'))), left4 = part === 'rest' ? all4.slice(n) : all4;
  return (left4.some(b => b.startsWith('<button')) ? btns(...left4.filter(b => b.startsWith('<button'))) : '') + left4.filter(b => !b.startsWith('<button')).join('') + (less.length ? fold(!(r.priced && x.cash) ? 'Put it back' : l.can.unstep ? 'Money, or put it back' : r.pays ? 'Money' : 'That\'s not what it came to', less.join('')) : ''); };
// One thing at a glance: what it is, the first thing or two said about it and where it's got to, in two or three short lines. A tap opens the rest.
// how: 'now' has its buttons in sight, because it's what's next. 'open' shows all of it.
const brief5 = (r, lines) => { const out = [], cost = r.boxes.filter(b => typeof b[2] === 'string' && /^money/.test(b[2])).length;
  for (const [b, v] of lines) { if (out.length > 1) break; const k = typeof b[2] === 'string' ? b[2] : '', label = b[1].replace(/\s*\([^)]*\)\s*$/, '').replace(/[?.:]+$/, '');
    if (reachy(b) || /^(tick|photo)/.test(k) || /^\/api\/file\//.test(v)) continue; if (/^(text|long|rows|email)/.test(k) || (/^money/.test(k) && cost < 2)) out.push(v); else if (!k) { if (!/^(yes|no|none|not|neither|nothing|other|any|don't|i don't)\b/i.test(v)) out.push(v); } else if (/^date/.test(k) && r.boxes.filter(b => /^date/.test(b[2])).length < 2) out.push(v); else if (label.length < 24) out.push(`${label}: ${v}`); }
  return [...out, ...lines.filter(([b]) => /^tick/.test(b[2])).map(([b]) => b[1])]; };
export const entry = (d, name, x, more = '', how = '') => {
  const r = d.records[name], l = x.log, it = { record: name, id: x.id, v: l.v }, lines = says(r, x), top = lines.splice(0, lines[0]?.[0][0] === r.day ? 2 : 1);
  const line = ([b, v]) => `<br>${/^tick/.test(b[2]) ? '' : h((l.yours ? b[1] : b[1]).replace(/\s*\([^)]*\)\s*$/, '').replace(/\?$/, '').replace(/^your (\w)/i, (_, c) => c.toUpperCase())) + ': '}${/^long/.test(b[2]) && /\n/.test(v) ? `<span class="long">${links(v)}</span>` : ring4(b[2], v) || links(v)}`;
  if (l.pass) return `<div class="card" data-e="${h(name)} ${h(x.id)}"><b>${h(d.period?.pass || 'Not this time')}</b><div class="small">${h([l.words && Object.values(l.words)[0], signed(l.changed || l)].filter(Boolean).join(', '))}</div>${l.can.change ? fold('Change', form('/record/change', plus5('/record/change', it, r.boxes).map(b => field(b, x[b[0]])).join(''), 'Save', it)) : ''}</div>`;
  const title = h([r.number && `${r.number} ${x.no ?? x.id}`, ...top.map(([, v]) => v)].filter(Boolean).join(', ')), by6 = !l.yours && l.name && !/^(Whoever runs it|Sent in|From your page|Name kept back)$/.test(l.name) && !Object.values(d.helpers || {}).includes(l.name) && ![...top, ...lines].some(([, v]) => String(v).toLowerCase().includes(l.name.toLowerCase())) ? [h(l.name)] : [], short = [...by6, ...brief5(r, lines).map(v => links(v))].join(' · '), bold = w => `<div class="small"><b>${w}</b></div>`;
  // What has to be seen without opening it: where it's got to, and whatever somebody still has to do about it.
  const state = (x.ring ? ring5(x.ring) : '') + (x.line ? `<div>${h(x.line)}</div>` : '') + (r.priced && x.cash ? `<div><b>${h(cost4(r, x.cash))}</b></div>` : '') + (l.back ? bold(`Crossed out ${by5(l.back)}${l.back.why ? `: ${h(l.back.why)}` : ''}`) : '')
    + (l.waits ? bold(l.waits.length ? `Not seen it yet: ${h(l.waits.join(', '))}` : 'Everybody\'s seen this') : '') + (l.like && !l.back ? bold(h(l.like)) : '') + (l.can.not ? `<div class="small">${h(l.can.not)}</div>` : '') + (l.taken && !l.did && !l.cant && !l.back ? bold(l.taken.yours ? 'You have this one' : `${h(l.taken.name)} has this one`) : '')
    + (l.ask ? `<div class="small"><b>${h(l.ask)}</b>${l.ok ? `. Agreed by ${h(signed(l.ok))}` : l.cant ? '' : ', not counted yet'}</div>` : '') + (l.check ? bold(l.can.ok ? 'This was changed a little. Is it still right?' : l.check.no ? 'They said no to your change' : 'Changed, and waiting for their yes') : '') + (l.wrong ? `<div class="small"><b>${h(l.wrong.name)} says this isn't right.</b> ${h(l.wrong.why)}</div>` : '')
    + (l.did ? `<div class="small">${done5(l)}</div>` : l.cant ? `<div class="small"><b>${l.ask && !l.ok ? 'The answer is no' : 'Couldn\'t be done'}: ${h(l.cant.why)}</b></div>` : '') + (l.notes?.length ? `<div class="small">${l.notes.at(-1).mine ? 'Only you see this: ' : ''}${links(l.notes.at(-1).words.slice(0, 90))}${l.notes.at(-1).words.length > 90 ? '...' : ''}</div>` : '');
  const now = [l.unseen && act('/record/seen', it, 'I\'ve seen this', '', 'main'), l.check && l.can.ok && act('/record/ok', { ...it, yes: true }, 'Yes, that\'s right', '', 'main'), l.check && l.can.ok && act('/record/ok', { ...it, yes: false }, 'No'),
    l.can.same && act('/record/same', it, 'It\'s the same one', '', 'main'), l.can.other && !l.can.done && act('/record/other', it, 'No, it\'s another one'), l.can.yes && act('/record/yes', it, 'Agree', '', l.can.same ? 'quiet' : 'main'), l.can.in && !(l.check) && act('/record/in', it, l.in ? 'Take it out again' : r.passes, '', l.in ? 'quiet' : 'main'), l.can.done && !(l.can.in && !l.in) && act('/record/done', it, l.can.same ? 'No, it\'s another one' : 'Dealt with', '', l.can.same ? 'quiet' : 'main'), l.can.sorted && act('/record/sorted', it, 'It was right'),
    l.can.take && act('/record/take', it, 'I\'ll do it', '', 'main'), l.can.did && !l.can.take && !l.ended && act('/record/did', it, 'Done', '', 'main')].filter(Boolean);
  const ended = l.can.did && !l.can.take && l.ended ? fold('Done', form('/record/did', Object.fromEntries(l.ended.map(([k, ...b]) => [k, b])), 'Done', it)).replace('<details class="card">', '<details class="ask">') : '';
  const nope = l.can.no ? fold('Say no', form('/record/cant', box('Anything to tell them? You can leave it empty', 'why', 'text?'), 'Say no', it)).replace('<details class="card">', '<details class="ask">') : '';
  const seen = how !== '', n6 = Math.max(1, 3 - now.length - !!nope - !!ended), first = seen ? [...now, ended, nope, ...own4(r, name, x, 'now', n6)].filter(Boolean) : [];
  const rest = `<div class="small">${h(signed(l))}${l.late ? ' <b>· written up later</b>' : ''}${l.changed ? ` · changed ${by5(l.changed)}` : ''}</div><div>${lines.map(line).join('').replace(/^<br>/, '')}</div>` + (l.back && l.can.restore ? btns(act('/record/restore', it, 'Put it back')) : '')
    + (l.notes || []).map(n => `<div class="small">${n.mine ? '<b>Only you see this:</b> ' : ''}<span style="white-space:pre-line;color:var(--ink)">${links(n.words)}</span> · ${h(signed(n))}</div>`).join('')
    + (l.went ? `<div class="small"><b>You let this through:</b> ${h(l.went)}</div>` : '') + (l.front && l.done ? `<div class="small"><b>${h(l.front)}.</b> Dealt with by ${h(signed(l.done))}</div>` : '') + (l.check && !l.can.ok && l.can.words ? act('/record/words', it, 'Put their words back') : '') + more
    + (l.was ? fold('What it said before', l.was.map(w => `<p class="small">${h(signed(w.log))}: ${says(r, w).map(([b, v]) => h(`${b[1]}: ${v}`)).join(' · ')}</p>`).join('')) : '')
    + (l.pressed?.length ? (list => list.slice(0, 1).join('') + (list.length > 1 ? fold('Before that', list.slice(1).join('')) : ''))([...l.pressed].reverse().map(p => `<div class="small"><b>${h(p.say)}</b>${p.gave ? ` (${h(p.gave)})` : ''}: ${h(signed(p))}</div>`)) : '') + (l.can.unpress ? btns(act('/record/unpress', it, 'Undo')) : '')
    + (!seen && now.length ? btns(...now) : '') + (!seen ? ended : '') + own4(r, name, x, seen ? 'rest' : '', n6)
    + (r.give && (l.can.give || l.can.drop) ? fold('Give it to somebody', form('/record/take', pick('Who', 'to', r.give), 'Give it', it)) : '')
    + (l.can.join && !l.can.same ? (o => o.length ? fold('It\'s the same as another one', form('/record/same', pick('Which one?', 'to', o), 'They\'re the same', it)) : '')((d.records?.[name]?.all || []).filter(y => y.id !== x.id && !y.log.back && !y.log.did && !y.log.cant).map(y => [y.id, [r.number && `${r.number} ${y.no ?? y.id}`, ...r.boxes.slice(0, 2).map(b => y.log.words?.[b[0]] ?? y[b[0]])].filter(v => typeof v === 'string' && v).join(', ').slice(0, 70)])) : '')
    + (seen ? '' : nope)
    + (l.can.did && !l.can.take ? fold('It couldn\'t be done', form('/record/cant', box('Why not?', 'why'), 'Save', it)) : '') + (l.can.drop ? act('/record/drop', it, l.taken.yours ? 'I can\'t do it after all' : 'Take it off them') : '') + (l.can.undo ? act('/record/undo', it, 'Put it back on the list') : '')
    + (l.can.change ? fold(l.can.note ? 'Change, or add a note' : 'Change', form('/record/change', plus5('/record/change', it, r.boxes).filter(b => !l.hid?.includes(b[0])).map(b => field(b, x[b[0]])).join('') + (r.whose && l.whose !== undefined ? pick('Whose is it?', 'whose4', r.whose, l.whose, 'Mine') : '') + since8(d, r, l.at.slice(0, 10)), 'Save', it) + (!l.can.back ? '' : l.yours || !d.people || !d.role ? act('/record/back', it, 'Cross it out', 'Cross this out? It can still be read.') : fold('Cross it out', form('/record/back', box('Why? Whoever sent it reads this. You can leave it empty', 'why', 'text?'), 'Cross it out', it))) + note4(d, it, l)) : l.can.note ? fold('Add a note', note4(d, it, l)) : '')
    + (l.can.wrong ? fold('That\'s not right', form('/record/wrong', box('What\'s wrong with it?', 'why', 'long'), 'Tell them', it)) : '');
  const reach6 = l.taken?.yours && !l.did && !l.cant ? lines.filter(([b]) => reachy(b)).map(([b, v]) => `<div>${ring4(b[2], v) || links(v)}</div>`).join('') : '';      // the one who has it needs to get there or ring
  const head = `<b>${title}</b>${short ? `<div class="say2">${short}</div>` : ''}${reach6}${state}`;
  return `<div class="card one${l.back ? ' gone' : ''}" data-e="${h(name)} ${h(x.id)}">${how === 'open' ? `<div>${head}</div>${rest}` : `<details><summary>${head}</summary>${rest}</details>`}${first.length ? btns(...first) : ''}</div>`;
};
// Who did it isn't always who tapped it: `did` in app.mjs says, and then that's what's on it for good.
const done5 = l => !l.did.who && !l.did.on && !l.did.name ? `<b>Done</b> ${h(when(l.did.at))}` : `<b>Done</b>${l.did.who ? ` by ${h(l.did.who)}` : ''}${l.did.on ? `, ${h(nice(l.did.on))}` : ''}${l.did.who || l.did.on ? `. Put in by ${h(signed(l.did))}` : ` by ${h(signed(l.did))}`}`;
// Everything that needs this person, whatever kind it is: goes at the very top.
const alone = d => d.role === 'owner' && d.setup?.settings.some(b => b[0] === 'myname') && d.people && !d.people.some(p => p.role !== 'owner' && !p.gone) && last && location.hash.slice(1) !== last[0]
  ? `<div class="card">Nobody else can get in yet. ${btns(...ways.filter(w => w.free.length).map(w => act('/people/each', { list: w.list }, w.free.length > 1 ? `Give each ${w.one} a code (${w.free.length})` : `Give ${w.free[0][1]} a code`)), `<button type="button" class="quiet" data-tab="${last[0]}">Add them</button>`)}</div>`
  : ways.filter(w => w.lone.length && w.free.length).slice(0, 1).map(w => `<div class="card"><b>Which ${h(w.one)} is ${h(w.lone[0][1])}'s?</b>${form('/list/change', pick(cap(w.one), 'id', w.free), 'Save', { list: w.list, [w.box]: w.lone[0][0] })}${act('/people/change', { id: w.lone[0][0], lone: true, sees: true }, 'None: show them what I see')}${act('/people/change', { id: w.lone[0][0], lone: true }, 'None of them')}</div>`).join('');
// Things of theirs, or that they need to see, from `lists` in app.mjs: cards(d, 'horses'). If it's theirs, they can ask for a change, and it stays as it was until there's a yes.
const asked4 = (l, w) => l.boxes.filter(b => b[0] in w.to).map(b => `${b[1]}: ${told(b, w.to[b[0]]) || 'nothing'}`).join(', ');
const noted5 = (x, it) => (x.notes || []).map(n => `<div>${n.mine ? '<b>Only you see this:</b> ' : ''}${h(n.words)}</div>${btns(act('/list/unnote', { ...it, n: n.n }, 'Take that note off'))}`).join('') + fold('Add a note', jot7('/list/note', 'Like what happened to it, or what it\'s worth', it, true));
export const cards = (d, name, only = () => true, more = () => '') => { const l = d.lists?.[name]; return !l ? '' : all(l.items.filter(only), x => { const [first, ...rest] = l.boxes.map(b => [b, told(b, x[b[0]], x.words?.[b[0]])]).filter(([, v]) => v);
  return `<div class="card"><b>${h([l.number && `${l.number} ${x.id}`, first?.[1]].filter(Boolean).join(', '))}</b><div>${rest.map(([b, v]) => `${/^tick/.test(b[2]) ? '' : h(b[1]) + ': '}${h(v)}`).join('<br>')}</div>${(x.notes || []).map(n => `<div class="small">${h(n.words)}</div>`).join('')}${x.want ? `<div class="small"><b>${x.want.no ? 'The answer was no' : 'Waiting for a yes'}: ${h(asked4(l, x.want))}</b></div>` : ''}${more(x)}${x.ask ? fold('Ask for a change', form('/list/ask', l.boxes.filter(b => b[0] in x).map(b => field(b, x[b[0]])).join(''), 'Ask', { list: name, id: x.id })) : ''}</div>`; }, 'None yet.'); };
const wants = d => (d.setup?.lists || []).flatMap(l => (l.want || []).map(w => { const x = l.items.find(y => y.id === w.id) || {}, it = { list: l.name, id: w.id }; return warn(`${w.name || 'Somebody'} asks to change ${told(l.boxes[0], x[l.boxes[0][0]])}`, `<div>${h(asked4(l, w))}</div><div class="small">Now: ${l.boxes.filter(b => b[0] in w.to).map(b => h(told(b, x[b[0]]) || 'nothing')).join(', ')}</div>` + btns(act('/list/agree', { ...it, yes: true }, 'Yes, change it', '', 'main'), act('/list/agree', { ...it, yes: false }, 'No')));})).join('');
const few = list => list.slice(0, 5).join('') + (list.length > 5 ? fold(`And ${list.length - 5} more`, list.slice(5).join('')) : '');
const waits4 = d => few(Object.entries(d.records || {}).flatMap(([name, r]) => r.all.filter(x => x.log.yours && x.log.ask && !x.log.ok && !x.log.back && !x.log.cant && !x.log.can.yes).map(x => fold(`Waiting for somebody else's yes: ${says(r, x).slice(0, 2).map(([, v]) => v).join(', ')}`, entry(d, name, x)))));
const guesses = d => { const s = (d.setup?.settings || []).filter(b => b[4] === 'new'); return s.length ? fold(s.map((b, i) => { const w = b[1].split('.')[0]; return i ? w.toLowerCase() : w; }).join(', and ') + '?', form('/settings', s.map(b => field(b, b[3])).join(''), 'Save')) : ''; };      // a figure that was guessed is settled the first time it matters
// The first time a guessed rule is answered, one tap settles it for good. One at a time.
const settle = d => { const r = (d.rules || []).find(r => r.ask), b = r?.box && d.setup?.settings.find(s => s[0] === r.box); return r ? `<div class="card"><b>${r.ask === 'no' ? 'You said no to this' : 'You let this through. Is it always fine?'}</b><div>${h(r.why)}</div>${r.ask === 'no' ? '<div>From now on?</div>' : ''}${btns(act('/rule', { key: r.key, is: r.ask }, r.ask === 'no' ? 'Always say no' : 'Yes, always', '', 'main'), act('/rule', { key: r.key, is: 'ask' }, r.ask === 'no' ? 'Ask me each time' : 'Keep asking me'))}${b ? fold('It should be another figure', form('/settings', field(b, b[3]), 'Save')) : ''}</div>` : ''; };
const settled4 = d => { const l = (d.rules || []).filter(r => r.is); return l.length ? fold(`Rules you've settled (${l.length})`, l.map(r => row(r.why, r.is === 'fine' ? 'Always fine' : r.is === 'no' ? 'Always no' : 'Asks each time', act('/rule', { key: r.key, is: '' }, 'Change'))).join('')) : ''; };
// They put in what it really came to, and these are the plain rules that explain it: one tap makes it the rule.
const odd4 = d => { const o = d.odd; return !o || d.guess ? '' : `<div class="card"><div class="small">The first one ${h(o.words)}</div><b>${h(o.on ? `${o.on} comes to` : 'It comes to')} ${money(o.comes)}. Is that right?</b>${btns(act('/odd', { k: o.k, yes: true }, 'Yes', '', 'main'), act('/odd', { k: o.k }, 'Not sure yet'))}${fold('No', form('/record/figure', box('What did it really come to?', 'pence', 'money'), 'Save', { record: o.record, id: o.id }))}</div>`; };
const learn4 = d => { const g = d.guess; return !g ? '' : g.ask ? `<div class="card"><b>${h(g.ask)}</b>${btns(act('/learn', { i: 0 }, 'Yes', '', 'main'), act('/learn', { i: -1 }, 'No, just this one'))}</div>` : `<div class="card"><b>${h(g.on)}: ${money(g.real)}, not ${money(g.said)}.</b><div>${g.fits.length > 1 ? 'Which of these is why?' : 'Is this why?'}</div>${btns(...g.fits.map((s, i) => act('/learn', { i }, s, '', i ? 'quiet' : 'main')), act('/learn', { i: -1 }, g.period ? 'None of these' : 'Just this one'))}</div>`; };
const known4 = d => d.learned?.length ? fold(`How it's worked out: what you've taught it (${d.learned.length})`, d.learned.map((s, i) => row(s, '', act('/unlearn', { i }, 'Not a rule'))).join('')) : '';
const olds4 = d => d.olds ? `<div class="card"><b>The new figure counts from ${h(nice(d.olds))} on.</b><div>What was there before keeps what it came to.</div>${btns(act('/olds', {}, 'Right', '', 'main'), act('/olds', { all: true }, 'No, change those too'))}</div>` : '';
// One rule at a time, asked by the app itself on the day it matters. `'ask'` on a setting in app.mjs.
const quiz4 = d => { const q = d.quiz; if (!q || d.guess || d.odd || d.olds || (d.rules || []).some(r => r.ask)) return ''; return `<div class="card"><div class="small">${q.start ? 'Where had you got to before today?' : q.came === undefined ? 'So it fits how you do it' : `This came up ${q.since ? `on ${day(q.since)}` : 'just now'}${q.came ? `: ${h(q.came)}` : ''}`}</div>${!q.of && q.now === '' ? '' : `<b>${h(q.of ? q.q : `${q.q}: ${q.box[2] === 'money' ? money(q.now) : /^date/.test(q.box[2]) ? day(q.now) : q.now}. Is that right?`)}</b>`}${!q.of && q.now === '' ? form('/settings', field(q.box, ''), 'Save') + btns(act('/ask', { k: q.k, skip: true }, q.start ? 'Nothing yet' : 'Not now')) : q.of ? (q.is ? `${q.on ? `<div class="small">${h(q.on)}:</div>` : ''}<div class="ways">${q.of.map((w, i) => `<div>${act('/ask', { k: q.k, i }, w)}<span class="small">${h(q.is[i] || 'Nothing')}</span></div>`).join('')}</div>` : '') + btns(...(q.is ? [] : q.of.map((w, i) => act('/ask', { k: q.k, i }, w))), act('/ask', { k: q.k, skip: true }, 'Not now')) + (q.n ? q.n === 'money' ? fold('Another amount', form('/ask', box('How much?', 'n', 'money'), 'Save', { k: q.k })) : fold('Another number', form('/ask', box(q.n === 'days' ? 'How many days?' : 'How many?', 'n', 'number'), 'Save', { k: q.k })) : '') + fold('None of these', form('/ask', box('How does it work, then? In your own words', 'other', 'long'), 'Save', { k: q.k })) : btns(act('/ask', { k: q.k }, 'Yes', '', 'main'), act('/ask', { k: q.k, skip: true }, 'Not now')) + fold('No', form('/settings', field(q.box, q.now), 'Save'))}</div>`; };
// Everybody puts theirs in and says when they've finished. Till then nobody is sent anybody else's: `sealed` on a record in app.mjs.
const sealed5 = d => (d.sealed || []).map(s => { const b = (how, words, look = '', sure = '', more = {}) => act('/sealed', { record: s.record, how, ...more }, words, sure, look), names = s.still.map(p => p.name), away = s.still.filter(p => p.id);
  if (s.late) return s.open ? '' : '<div class="card">The others go first. It opens for you once they\'ve finished.</div>';
  if (s.open) return s.boss ? fold('Everybody\'s finished', `<div>What's there is settled, and only you can change it. Whoever joins now can still put theirs in.</div>${btns(b('on', 'Let everybody carry on', '', 'Open it again? Nobody sees anybody else\'s till they\'ve all finished again.'))}`) : '';
  return `<div class="card">${s.me ? s.in ? '<b>You\'ve finished.</b>' : btns(b('done', s.say, s.some ? 'main' : 'quiet')) : ''}<div class="small">${s.boss && s.early ? 'The others see nothing of each other\'s' : `Nobody sees anybody else's${s.boss ? ', not even you,' : ''}`} till everybody's finished. Still to go: ${h(names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)}.</div>${s.me && s.in ? btns(b('more', 'I haven\'t finished after all')) : ''}${away.length ? fold('Somebody isn\'t going to?', btns(...away.map(p => b('skip', `Don't wait for ${p.name}`, '', '', { id: p.id })))) : ''}</div>`; }).join('');
// What they've told the app that it can't do by itself yet: one tap copies it, though Claude finds it there anyway.
const told9 = d => d.told9?.length ? fold(`Waiting for Claude to build in (${d.told9.length})`, `${d.told9.map(([q, w]) => `<div class="small">${h(q)} <b>${h(w)}</b></div>`).join('')}<p class="small">Next time you're with Claude, ask for anything, or paste this.</p>${btns(copy(`Build in what I've told the app: ${d.told9.map(([, w]) => w).join('. ')}`, 'Copy it for Claude'))}`) : '';
const later4 = d => d.quiz?.k === 'myname';      // that one can wait till the end of the page
export const front = (d, late = false) => learn4(d) + olds4(d) + settle(d) + odd4(d) + (late ? '' : quiz4(d)) + told9(d) + sealed5(d) + front1(d) + guesses(d);
const agreeAll = d => Object.entries(d.records || {}).map(([name, r]) => { const list = r.all.filter(x => x.log.can.all); return list.length > 2 ? act('/record/yes', { record: name, ids: list.map(x => x.id) }, `Agree all ${list.length}`, `Agree all ${list.length} without looking at each one?`) : ''; }).join('');
const new4 = (d, name, x) => d.period?.of.includes(name) && x.log.front === `New ${d.records[name].one}`, fresh4 = d => { const P = d.period; if (!P?.boss) return ''; let at; try { at = sessionStorage.getItem('turn'); } catch {} const n = P.list.map(p => [p, P.of.flatMap(k => (d.records[k]?.all || []).filter(x => x.period === p.id && x.log.can.done && new4(d, k, x))).length]).filter(([p, n]) => n && String(p.id) !== String(at ?? P.now)); return n.length ? btns(...n.map(([p, n]) => `<button type="button" class="quiet" data-turn="${h(p.id)}">${n} new for ${h(p.name)}</button>`)) : ''; };
const front1 = d => alone(d) + fresh4(d) + wants(d) + waits4(d) + agreeAll(d) + few(Object.entries(d.records || {}).flatMap(([name, r]) => r.all.filter(x => (x.log.can.done && !new4(d, name, x)) || x.log.can.yes || x.log.can.sorted).map(x => warn(x.log.can.done ? x.log.front : x.log.can.yes ? x.log.ask : 'Somebody says this isn\'t right', entry(d, name, x, '', 'now')))));
// log(d, 'visits'), or only some: log(d, 'visits', x => x.day === d.today). Newest first, the older ones in a fold. Things still to be done (`does`): soonest first, or longest waiting, and what's finished in a fold.
export const log = (d, name, only = () => true, none = 'Nothing yet.') => {
  const r = d.records?.[name]; if (!r) return '';
  const on = x => `${r.day ? x[r.day] : ''} ${x.log.at}`, due = r.does && r.boxes.find(b => b[2] === 'date')?.[0], next = x => due && !x.log.did && !x.log.cant && !x.log.back, list = r.all.filter(only).sort((a, b) => next(b) - next(a) || (next(a) ? String(a[due]).localeCompare(String(b[due])) : on(b).localeCompare(on(a))) || b.id - a.id), one = x => entry(d, name, x, '', short5(r) ? 'now' : '');
  if (r.does) {      // whoever asked goes on seeing how it ended for a few days
    const end = x => x.log.did || x.log.cant, over = x => x.log.back ? !(x.log.can.restore && x.log.back.at.startsWith(d.today)) : (end(x) && !(x.log.yours && d.role !== 'owner' && !x.log.can.undo && end(x).at.slice(0, 10) >= later(d.today, -3))), left = list.filter(x => !over(x)), done = list.filter(over);
    if (!due) left.sort((a, b) => !!a.log.back - !!b.log.back || !!end(a) - !!end(b) || !!a.log.taken - !!b.log.taken || a.log.at.localeCompare(b.log.at) || a.id - b.id);
    return all(left.slice(0, 30), one, done.length ? 'Nothing left to do.' : none) + (left.length > 30 ? fold(`And ${left.length - 30} more`, left.slice(30).map(one).join('')) : '') + (done.length ? fold(`Finished${done.some(x => x.log.back) ? ' or crossed out' : ''} (${done.length})`, done.slice(0, 200).map(one).join('')) : '');
  }
  const n = Object.keys(d.records).length > 1 ? 4 : 8, most = list.length < n + 3 ? list.length : n; return all(list.slice(0, most), one, none) + (list.length > most ? fold(`Older (${list.length - most})`, list.slice(most).map(one).join('')) : '');
};
const short5 = r => r.all.filter(x => !x.log.back && !x.log.cant && !x.log.did).length < 5;      // four or fewer: no need to open one to do something with it
// By where each one has got to, longest waiting first. `group: 'heat'` in app.mjs keeps those apart that can't go together.
export const stages = (d, name, which = () => true, past) => { const r = d.records?.[name]; if (!r?.steps) return ''; const every4 = r.all.filter(which), last = r.steps.at(-1).k, live = every4.filter(x => !x.log.back && !x.log.cant), old = every4.filter(x => x.log.back || x.log.cant), g = r.group && r.boxes.find(b => b[0] === r.group), since = x => x.days?.[x.step] || x.log.at, sort = l => l.sort((a, b) => since(a).localeCompare(since(b)) || a.id - b.id), one = x => entry(d, name, x, '', x.step !== last && short5(r) ? 'now' : '');
  const list = (l, i) => { const next = r.steps[i + 1], can = l.filter(x => x.log.can.step), go = next.all && can.length > 1 ? act('/record/step', { record: name, from: r.steps[i].k, ids: can.map(x => x.id) }, `${next.to}: all ${can.length}`, `All ${can.length}?`, 'main') : ''; const sets = new Map(); for (const x of l) { const k = x.log.front && !x.log.done ? x.id : JSON.stringify([payer(r, x), r.boxes.map(b => x[b[0]]), x.line, x.cash?.left]); sets.has(k) ? sets.get(k).push(x) : sets.set(k, [x]); }
    const bunch = s => { if (s.length < 2) return one(s[0]); const x = s[0], cans = s.filter(x => x.log.can.step); return `<div class="card"><b>${s.length} × ${h([...new Set([payer(r, x), ...says(r, x).map(([, v]) => v)])].filter(v => v !== '✓').slice(0, 4).join(', '))}</b>${x.line ? `<div>${h(x.line)}</div>` : ''}${r.priced && x.cash ? `<div>${h(cost4(r, x.cash))} each</div>` : ''}${next && cans.length > 1 ? btns(act('/record/step', { record: name, from: r.steps[i].k, ids: cans.map(x => x.id) }, `${next.to}: all ${cans.length}`, '', 'main')) : ''}${fold('One at a time', s.map(one).join(''))}</div>`; }, bunches = [...sets.values()];
    return go + all(bunches.slice(0, 40), bunch) + (bunches.length > 40 ? fold(`And ${sum(bunches.slice(40), s => s.length)} more`, bunches.slice(40).map(bunch).join('')) : ''); };
  return r.steps.slice(0, -1).map((s, i) => { const l = sort(live.filter(x => x.step === s.k)); if (!l.length) return i || past ? '' : `<h2>${h(s.name)}</h2><p>Nothing here now.</p>`;
    const groups = g ? [...new Set(l.map(x => String(x[r.group] ?? '')))].map(v => [told(g, v, l.find(x => String(x[r.group] ?? '') === v).log.words?.[r.group]) || 'Not said', l.filter(x => String(x[r.group] ?? '') === v)]) : null;
    return `<h2>${h(s.name)} (${l.length})</h2>` + (groups && groups.length > 1 || groups?.[0][0] ? groups.map(([t, l]) => `<h3>${h(t)} (${l.length})</h3>${list(l, i)}`).join('') : list(l, i)); }).join('')
    + (past && !live.some(x => x.step === last) ? '' : fold(`${r.steps.at(-1).name} (${live.filter(x => x.step === last).length})`, live.filter(x => x.step === last).sort((a, b) => since(b).localeCompare(since(a)) || b.id - a.id).slice(0, 200).map(one).join(''))) + (old.length ? fold(`Crossed out or not done (${old.length})`, old.map(one).join('')) : ''); };
// What's still to come in, and from which.
const payer = (r, x) => { const b = r.boxes.find(b => b[0] === r.about) || r.boxes.find(b => /^(name|who|from|customer|member)$/.test(b[0])); return (b && String(x.log.words?.[b[0]] || x[b[0]] || '').trim()) || x.cash?.who || (!x.log.yours && !/^(Whoever runs it|Sent in|From your page|)$/.test(x.log.name || '') && x.log.name) || says(r, x)[0]?.[1] || ''; };
const small = s => s.charAt(0).toLowerCase() + s.slice(1);
const owed4 = (d, name) => { const r = d.records[name], l = r.pays && r.priced ? r.all.filter(x => !x.log.back && x.cash?.left) : [], by = new Map(); if (!l.length) return '';
  if (d.role && d.role !== 'owner' && !l.some(x => x.log.can.pay)) return `<p class="big">${money(sum(l, x => x.cash.left))} to pay</p>`; for (const x of l) { const who = payer(r, x), k = who.toLowerCase(); by.has(k) ? by.get(k).l.push(x) : by.set(k, { who, l: [x] }); }
  return fold(`${money(sum(l, x => x.cash.left))} still to come in, from ${by.size}`, all([...by.values()].sort((a, b) => a.who.localeCompare(b.who)), ({ who, l }) => { const can = l.filter(x => x.log.can.pay), left = sum(l, x => x.cash.left); return row(who, `${money(left)} for ${many(l.length, r.one, r.many && small(r.many))}`, can.length ? act('/record/pay', { record: name, ids: can.map(x => x.id) }, `Paid ${money(sum(can, x => x.cash.left))}`) : ''); })); };
// What they were really paid or charged for that week or month, beside what it comes to here.
const real4 = (d, n, p, here) => { const was = d.real?.[n]?.[p.id]; return (was === undefined ? '' : `<p>${was === here ? `It matches: ${money(was)}.` : `Really ${money(was)}: ${money(Math.abs(was - here))} ${was > here ? 'more' : 'less'} than here.`}</p>`) + fold(was === undefined ? 'Was it really something else?' : 'Change what it really was', form('/period/real', { pence: ['What it really came to', 'money'] }, 'Save', { record: n, id: p.id })); };
// The page, made from app.mjs: page(). Something that has to be drawn, like a calendar or a plan of the room, goes in with page({ top: d => html }) or page({ under: d => html }).
export const page = (more = {}) => start(async () => {
  const el = $('#now') || $('main').appendChild(Object.assign(document.createElement('div'), { id: 'now' })), d = await call('/me').catch(e => { if (!e.door) throw e; }); if (!d) return draw(el, `<p class="big">This is private.</p>${door()}`);      // only one person's, and this isn't a phone or browser they've opened it on
  const names = Object.keys(d.records || {}), head = $('main > h1') || $('main').insertAdjacentElement('afterbegin', document.createElement('h1'));
  document.title = head.textContent = d.app;
  const titled = names.length > 1, title = r => h(r.many || cap(plural(r.one))), add = (n, open) => { const r = d.records[n], mine = !d.role && r.single && (d.sent || []).some(x => x.record === n && x.is); if (mine) return theirs4(d, n) + (r.single === true ? '' : fold('Answer for somebody else', write({ ...d, sent: [] }, n, {}, 'Send'))); const sent = d.role || !r.add ? '' : theirs4(d, n), w = write(sent ? { ...d, sent: [] } : d, n, r.day ? { [r.day]: d.today } : {}, d.role || d.open ? '' : 'Send'); return sent + (!w ? '' : open || r.gone ? w : fold(sent ? `Another ${small(r.one)}` : `Add ${an(r.one)}`, w)); };      // what they sent stays in sight, never folded in with an empty form
  const call5 = d.ring ? `<p>${h(d.ring[0])}: <b>${ring4('phone', d.ring[1]) || h(d.ring[1])}</b></p>` : '';
  if (!d.role && !d.open) return draw(el, (d.welcome ? `<p class="big">${h(d.welcome)}</p>` : '') + call5 + (d.outside || []).map(x => typeof x === 'string' ? `<p>${h(x)}</p>` : Array.isArray(x) ? row(x[0], x[1] || '') : Object.entries(x).map(([t, l]) => l.length ? fold(`${t} (${l.length})`, all(l, y => Array.isArray(y) ? row(y[0], y[1] || '') : row(y))) : '').join('')).join('') + names.map((n, i) => add(n, !i)).join('') + (more.front?.(d) || '') + (d.join ? joining(d) : '') + door(names.length || d.join ? 'Been given a code? Put it in here' : 'Your code'));
  const boss = d.role === 'owner' || d.open, turn = n => d.period?.of.includes(n), total = n => (p, l) => { const r = d.records[n], c = good(l).filter(x => x.cash); return r.priced && c.length ? `<p class="big">${r.pays ? `${money(sum(c, x => x.cash.price))}, ${money(sum(c, x => x.cash.left))} still to pay` : `Comes to ${money(sum(c, x => x.cash.price))}`}</p>` + (!r.pays && boss && real4(d, n, p, sum(c, x => x.cash.price))) : ''; };
  let lead5 = ''; const some = n => { const r = d.records[n]; return n === lead5 ? some2(n, '') : some2(n, add(n, !boss && r.add && !r.looks && (!r.does || (r.sends && !r.items.length)) || (d.open && r.boxes.length < 4))); }, some2 = (n, form5) => { const r = d.records[n]; return form5 + (r.till && r.add && !r.boxes.some(b => Array.isArray(b[2]) && !b[2].length && !b[3]) ? `<p class="small">You can put it in, or change it, till ${h(r.till)}.</p>` : '') + owed4(d, n) + (r.steps ? turn(n) && (d.period.hand || d.period.once) ? turns4(d, n) : stages(d, n) : turn(n) ? rounds(d, n, total(n)) : log(d, n)); };
  const up5 = new Set(), card4 = ([n, id]) => { const x = d.records?.[n]?.all.find(x => x.id === id); if (!x) return ''; up5.add(x); return entry(d, n, x, '', 'now'); };
  // The ones at the top aren't in the list below as well, unless that one's counted by step or by round.
  const rest5 = n => { const r = d.records[n], all = r.all; if (!up5.size || r.steps || turn(n)) return some(n); r.all = all.filter(x => !up5.has(x)); const w = some(n); r.all = all; return r.all.every(x => up5.has(x)) ? w.replace('<p>Nothing yet.</p>', '') : w; };
  const facts = l => l.reduce((a, x) => { if (Array.isArray(x) && Array.isArray(a.at(-1)?.facts)) a.at(-1).facts.push(x); else a.push(Array.isArray(x) ? { facts: [x] } : x); return a; }, []);
  // What they open it for, in big words. Then putting one in, then what's next. A list with nothing in it is named and out of the way.
  const plain5 = d.only || (d.role && d.role !== 'owner' && !Object.values(d.records || {}).some(r => r.all.length || (r.add && !r.boxes.some(b => Array.isArray(b[2]) && !b[2].length && b[3] === null)))), none5 = [];
  const piece = x => x.facts ? (x.facts.length > 1 ? `<div class="card facts">${x.facts.map(row6).join('')}</div>` : row6(x.facts[0])) : x.card ? card4(x.card) : typeof x === 'string' ? `<p class="big">${h(x)}</p>` : Object.entries(x).map(([t, l]) => { l = [].concat(l); if (plain5) return `<h2>${h(t)}</h2>${all(l, y => Array.isArray(y) ? row6(y) : y?.card ? card4(y.card) : row(y), 'None.')}${share4(d, t)}`;
    if (!l.length) { none5.push(t); return ''; } return fold(/\d/.test(t) ? t : `${t} (${l.length})`, all(l, y => Array.isArray(y) ? row6(y) : y?.card ? card4(y.card) : row(y)) + share4(d, t)); }).join('');
  const tops = facts(d.top || []), n5 = tops.findIndex(x => typeof x !== 'string'), heads4 = (n5 < 0 ? tops : tops.slice(0, n5)).map(piece).join(''), under5 = (n5 < 0 ? [] : tops.slice(n5)).map(piece).join('') + (none5.length ? `<details class="small none"><summary>Nothing in: ${h(none5.join(', '))}</summary>${none5.map(t => d.role === 'owner' && d.people ? `<b>${h(t)}</b>${share4(d, t)}` : '').join('')}</details>` : '') + (l => l.length > 3 ? fold('How full it is', l.join('')) : l.join(''))((d.rooms || []).map(x => `<p>${h(x)}</p>`)), bs = pressed4(d.press, {}); let heads = heads4;
  const things = Object.entries(d.lists || {}).filter(([, l]) => l.items.length).map(([n, l]) => fold(`${l.many || cap(plural(l.one))} (${l.items.length})`, cards(d, n))).join('');
  // Nothing in it yet: what to do first, with its form open, and what comes after in a line each. Nothing else, so there's no wondering where to start.
  const bare = d.role === 'owner' && names.length > 0 && names.every(n => !d.records[n].all.length) && !(d.sealed || []).length, begin4 = () => { const go = w => btns(`<button type="button" class="main" data-tab="change">${w}</button>`), first = names.find(n => add(n, true));
    const steps = [...(d.setup?.lists || []).filter(l => !l.items.length).slice(0, 1).map(l => [`Put in your ${small(l.many || plural(l.one))}`, () => go('Put them in')]), ...(first ? [[`Add the first ${d.records[first].one}`, () => add(first, true)]] : []), ...(d.people && Object.keys(d.helpers || {}).length && !d.people.some(p => p.role !== 'owner' && !p.gone) ? [['Add whoever else uses it, and send them their links', () => go('Add them')]] : [])];
    return steps.length ? steps.map(([t, w], i) => i ? `<p>${i + 1}. ${h(t)}</p>` : `<div class="card"><h2>${steps.length > 1 ? '1. ' : ''}${h(t)}</h2>${w()}</div>`).join('') + (first && !(d.setup?.lists || []).some(l => !l.items.length) ? names.filter(n => n !== first).map(n => add(n)).join('') : '') + (d.quiz?.k === 'ring8' ? quiz4(d) : '') + (tops.some(x => x.facts?.some(y => /[1-9]/.test(y[1] || ''))) ? `<div class="top">${under5}</div>` : '') : ''; };      // what they had before the app is there to see straight away
  const split = names.length > 2, usual = () => { const w = boss && names.length ? add(names[0]) : ''; if (call5) heads = call5 + heads; if (w.startsWith('<details class="card">')) lead5 = names[0]; return heads + (lead5 ? w.replace('<details class="card">', '<details class="card add">') : '') + `<div class="top">${front(d, true)}${under5}</div>` + (later4(d) ? '' : quiz4(d)) + (more.top?.(d) || '') + (bs.length ? btns(...bs.filter(b => b.startsWith('<button'))) + bs.filter(b => !b.startsWith('<button')).join('') : '') + (split ? names.slice(0, 1) : names).map(n => (titled || (up5.size && !d.records[n].steps && turn(n)) ? `<h2>${title(d.records[n])}</h2>` : up5.size && d.records[n].all.some(x => !up5.has(x)) ? '<h2>The rest</h2>' : '') + rest5(n)).join('') + things + (more.under?.(d) || '') + (later4(d) ? quiz4(d) : '') + (d.role ? leave() : ''); }, now = () => { const go = bare ? begin4() : ''; return go ? go + (more.top?.(d) || '') + (bs.length ? btns(...bs.filter(b => b.startsWith('<button'))) + bs.filter(b => !b.startsWith('<button')).join('') : '') + (more.under?.(d) || '') + leave() : usual(); };
  // Something they have to see before they carry on: that, and nothing else until they've said so.
  const first4 = d.role && d.role !== 'owner' ? names.flatMap(n => d.records[n].all.filter(x => x.log.unseen).map(x => entry(d, n, x, '', 'open'))) : [];
  if (first4.length) return draw(el, `<p class="big">${first4.length > 1 ? `${first4.length} things have` : 'Something has'} changed. Have a look first.</p>${first4.join('')}${leave()}`);
  const pages = { now: 'Now', ...(split ? Object.fromEntries(names.slice(1).map(n => [n, d.records[n].many || cap(plural(d.records[n].one))])) : {}), ...(boss && (d.setup || d.people) ? { change: 'Change things' } : {}) }, draws = { now, change: () => setup(d) + ask7(d) + (d.people && d.helpers ? team(d.people, d.helpers) : ''), ...Object.fromEntries(names.map(n => [n, () => some(n)])) };
  draw(el, Object.keys(pages).length < 2 ? now() : tabs(pages) + (Object.hasOwn(pages, 'now') && tab(pages) in draws ? draws[tab(pages)]() : now()));
});
// The crossed out ones, for a page that draws its own list instead of log().
export const crossed = (d, name) => { const list = d.records?.[name]?.all.filter(x => x.log.back) || []; return list.length ? fold(`Crossed out (${list.length})`, list.map(x => entry(d, name, x)).join('')) : ''; };
export const did = list => list.filter(x => x.log?.did);
export const good = list => list.filter(x => !x.log?.back && !x.log?.pass && !(x.log?.ask && !x.log.ok));
// The door for people who add themselves (join in app.mjs), and their own details afterwards.
export const joining = (d, button = 'Join') => d.join ? form('/join', d.join.map(b => field(b)).join(''), button) : '';
export const door = (what = 'Your code') => `<form class="card" data-do="/sign-in" data-done="You're in."><label>${h(what)}<input name="code" required autocapitalize="none" autocomplete="off"></label><button>Open</button>${here() ? '<p class="small">If you run this app, your code is in START.txt, in its folder.</p>' : ''}</form>`;
let mine = '', joiners = '';   // the code of someone who joined by themselves, and what they're called in app.mjs
export const leave = () => `<p>${mine ? `<span class="small">Your code is <b>${h(mine)}</b>. It gets you back in, here or on another phone.</span><br>` : ''}${locks ? act('/sign-out', {}, 'Hide it now') : act('/sign-out', {}, 'Sign out', 'Sign out on this device?')}</p>`;
// With `lock = 5` in app.mjs, because others use the same computer: the code is asked for every time it's opened, and again after 5 minutes left alone.
let locks = 0;
const held = (box, k, v) => { try { if (v === undefined) return Number(box[k]) || 0; box[k] = v; } catch {} return 0; };
const shut = async now => { if (!locks || !(now || Date.now() - held(localStorage, 'seen') > locks * 60000)) return false; locks = 0; document.body.hidden = true; await post('/sign-out', {}, press()).catch(() => {}); location.reload(); return true; };
const watch = () => {
  for (const e of ['pointerdown', 'keydown', 'scroll', 'mousemove', 'touchstart']) addEventListener(e, async () => { if (locks && !await shut()) held(localStorage, 'seen', Date.now()); }, { capture: true, passive: true });
  for (const e of ['focus', 'pageshow', 'visibilitychange']) addEventListener(e, () => shut(), true);
  setInterval(shut, 3000, false); watching = true;
}; let watching;
let home = location.origin;                                                                  // on this computer, call() finds the address phones can use
const here = () => /^(localhost|127\.)/.test(location.hostname);
export const link = p => `${home}/?code=${p.code}`;
export const reach = () => here() ? '<p class="small">Links open on phones using the same wifi, while this is running. To use them anywhere, ask Claude to put it online.</p>' : '';
// One list for somebody who only needs that: a link of their own, and nothing else opens with it.
const list4 = t => String(t).replace(/[\d\s:(),.]+/g, ' ').trim().toLowerCase();
const share4 = (d, t) => d.role !== 'owner' || !d.people ? '' : `<details class="small"><summary>Somebody else needs this list</summary>${d.people.filter(p => !p.gone && [p.list, ...(p.lists || [])].some(x => x && list4(x) === list4(t))).map(p => `<div class="btns"><b>${h(p.name)}</b>${copy(link(p), 'Copy link')}${p.role === 'looks' && list4(p.list) === list4(t) ? act('/people/remove', { id: p.id }, 'Remove', 'Stop them getting in?') : act('/people/looks', { id: p.id, list: t, off: true }, 'Not this list')}</div>`).join('')}${form('/people/looks', field(['name', 'Who?', 'text']), 'Make them a link', { list: t })}<p>They see this list and nothing else.</p></details>`;
export const pass = p => `<div class="btns"><span class="small">Code <b>${h(p.code)}</b></span>${copy(link(p), 'Copy link')}${act('/people/new-code', { id: p.id }, 'New code', 'Stop the old code working?')}</div>`;
// Something nobody thought of: the owner asks it from here, and everybody gets it with the rest.
const ask7 = d => { const on = Object.entries(d.records || {}).map(([n, r]) => [n, cap(r.many || plural(r.one))]); return !d.asks || !on.length ? '' : `<details class="card"><summary>${d.people ? 'Ask them something else' : 'Put in something else'}</summary>${d.asks.map(e => `<div class="row"><b>${h(e.label)}</b>${act('/asks/off', { k: e.k }, 'Stop asking')}</div>`).join('')}${form('/asks/add', (on.length > 1 ? pick('With which?', 'record', on) : '') + box(d.people ? 'What do you want to ask? Like who needs a lift' : 'What is it?', 'label', 'text') + pick('How is it answered?', 'kind', [['yes', 'Yes or no'], ['number', 'How many'], ['text', 'In words']]) + field(['most', 'Only so many? Leave it empty if there\'s no limit', 'number?']), d.people ? 'Ask it' : 'Add it')}</details>`; };
let each = [], ticks = [], ways = [];   // boxes every person has a figure of their own in: `each` in app.mjs. And what whoever runs it lets a helper see and do
const own = p => form('/people/change', (p.role === 'owner' && !p.with ? '' : box('Name', 'name', 'text', p.name)) + [...each, ...(p.role === 'owner' ? [] : ticks)].map(b => field(b, p[b[0]])).join(''), 'Save', { id: p.id });
export const team = (people, roles) => `<details class="card" id="team"${people.some(p => !p.gone && Object.hasOwn(roles, p.role)) ? '' : ' open'}><summary>Helpers and their codes</summary>
  ${reach()}
  ${each.length ? people.filter(p => p.role === 'owner' && !p.with).map(p => fold(p.name || 'You', own(p))).join('') : ''}
  ${people.filter(p => !p.gone && (p.with || Object.hasOwn(roles, p.role))).map(p => `<div class="row"><div><b>${h(p.name || roles[p.role])}</b><div class="small">${h(p.with ? 'Runs it with you' : roles[p.role])}</div></div>${act('/people/remove', { id: p.id }, 'Remove', 'Stop them getting in?')}</div>${pass(p)}${fold('Change', own(p))}`).join('')}
  ${ways.filter(w => Object.hasOwn(roles, w.role) && w.free.length).map(w => act('/people/each', { list: w.list }, w.free.length > 1 ? `Give each ${w.one} a code (${w.free.length})` : `Give ${w.free[0][1]} a code`)).join('')}
  <form data-do="/people/add"><h3>Add someone</h3><label>Their name, or several with commas between<input name="name" required></label><label>What they do<select name="role">${[...Object.entries(roles), ['owner', 'Runs it with me: everything I can do']].map(([k, l]) => `<option value="${k}">${h(l)}</option>`).join('')}</select></label>${each.filter(b => typeof b[2] !== 'string').map(b => field(b, b[3])).join('')}<button class="quiet">Add</button></form>${joiners && !Object.hasOwn(roles, joiners) && people.some(p => !p.gone && p.role === joiners) ? `<h3>People who joined</h3>${people.filter(p => !p.gone && p.role === joiners).map(p => fold([p.name, p.phone].filter(Boolean).join(', '), pass(p) + act('/people/remove', { id: p.id }, 'Remove', 'Stop them getting in?'))).join('')}` : ''}</details>`;

// No signal: with `nosignal` in app.mjs, what's sent waits on this phone and goes in by itself, with the time it was done.
const shelf = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch {} return v ?? null; };
const post = (path, body, once, then) => fetch('/api' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-once': once, ...(shelf('sent') ? { 'x-sent': shelf('sent').join() } : {}), ...(then && { 'x-when': then }) }, body: JSON.stringify(body) });
const press = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 12);   // each press has its own mark, so sending it again never counts twice
const lost = new Map(), wait5 = ms => new Promise(r => setTimeout(r, ms));      // what was sent and never answered: pressed again, it goes with the mark it had
export async function call(path, body, name = '') {
  const send = body !== undefined && !looks.has(path) && `${path} ${JSON.stringify(body)}`; let r; const once = (send && lost.get(send)) || press(), tries = send && !/^\/(sign|people|join)/.test(path);
  const go = async (f, left = 2) => { try { const r = await f(); if (tries && left && [502, 503, 504, 522, 524].includes(r.status)) throw new Error('later'); return r; } catch (e) { if (!tries || !left || shelf('nosignal') || navigator.onLine === false) throw e; await wait5(left > 1 ? 700 : 2200); return go(f, left - 1); } };
  try { r = await go(() => body === undefined ? fetch('/api' + path, path === '/me' && shelf('sent') ? { headers: { 'x-sent': shelf('sent').join() } } : {}) : post(path, body, once)); if (send) lost.delete(send); }
  catch {
    if (body === undefined) throw Object.assign(new Error('It isn\'t running, or you\'re offline.'), { quiet: !!shelf('waiting')?.length });
    if (looks.has(path) || !shelf('nosignal') || /^\/(sign|people|join)/.test(path)) { if (tries) lost.set(send, once); throw Object.assign(new Error(tries ? 'It didn\'t get through. Press it again in a moment: it won\'t go in twice.' : 'It isn\'t running, or you\'re offline. Nothing was saved.'), { lost: true }); }
    const q = shelf('waiting') || [], same = q.some(x => x.path === path && JSON.stringify(x.body) === JSON.stringify(body)); if (!same) shelf('waiting', [...q, { path, body, name, once, at: Date.now() }]);
    return { say: same ? 'That\'s already waiting to go in.' : 'No signal. It\'s kept on this phone and goes in by itself.' };
  }
  home = r.headers.get('x-home') || home;
  const b = await r.json().catch(() => ({}));
  if (r.status === 409 && b.ask) { if (confirm(`${b.why}${b.guess ? ' (That\'s the app\'s guess, not something you\'ve said. It asks you about it.)' : ''}\n\n${b.wait ? 'Send it to whoever runs it for a yes?' : 'Go ahead anyway?'}`)) return call(path, { ...body, sure: [...(body.sure || []), b.why] }, name); throw new Error('Nothing was saved.'); }
  if (!r.ok) throw Object.assign(new Error(b.why || 'Something went wrong. Nothing was changed.'), { door: path === '/me' && r.status === 403 });
  if (path === '/me') for (const [n, x] of Object.entries(b.records || {})) if (x.live) lives.add(n);
  if (path === '/me' && b.nosignal && !shelf('nosignal')) { shelf('nosignal', true); navigator.serviceWorker?.register('/sw.js').catch(() => {}); }
  if (path === '/me' && b.lock) { watching || watch(); locks = b.lock.in ? b.lock.after : 0; if (await shut(!held(sessionStorage, 'open'))) return new Promise(() => {}); }
  if (path === '/me' && b.land) land = b.land;
  if (path === '/me') { for (const r of Object.values(b.records || {})) r.all = [...r.items, ...(r.out || [])]; each = b.each || []; ticks = b.ticks || []; ways = b.ways || []; mine = b.kitCode || ''; joiners = b.kitJoin || ''; }
  if (b.key) shelf('sent', [...(shelf('sent') || []), b.key].slice(-20));
  if (/^\/(sign-in|join)$/.test(path)) { held(sessionStorage, 'open', 1); held(localStorage, 'seen', Date.now()); }
  if (path === '/sign-out') { shelf('waiting', []); globalThis.caches?.delete('page'); }
  return b;
}
// What somebody looked up: const car = await found('/look') is the answer to form('/look', ...). It stays up, and it's asked again at every refresh, so it's never out of date.
const looks = new Set(), asked = path => { try { return JSON.parse(sessionStorage.getItem('asked' + path)); } catch { return null; } };
const ask = (path, body) => { try { body ? sessionStorage.setItem('asked' + path, JSON.stringify(body)) : sessionStorage.removeItem('asked' + path); } catch {} };
export async function found(path) { looks.add(path); const body = asked(path); if (!body) return null; try { return await call(path, body); } catch (e) { ask(path); say(e.message, true); return null; } }
let sending;
async function catchUp() {
  if (sending || !shelf('nosignal')) return; sending = true;
  try {
    for (let q; (q = shelf('waiting') || []).length;) {
      let r, b, sure = q[0].body?.sure || []; const go = () => post(q[0].path, sure.length ? { ...q[0].body, sure } : q[0].body, sure.length ? press() : q[0].once ?? press(), q[0].at).then(async x => { r = x; b = x.ok ? {} : await x.json().catch(() => ({})); });
      // What needs a yes goes to whoever runs it by itself. What only needs a second thought is asked now, so nobody types it twice.
      try { await go(); while (r.status === 409 && b.ask && sure.length < 9 && (b.wait || confirm(`${q[0].name}\n\n${b.why}\n\nGo ahead anyway?`))) { sure = [...sure, b.why]; await go(); } } catch { break; }
      if (!r.ok) shelf('refused', [...(shelf('refused') || []), `${q[0].name}: ${b.why || 'it couldn\'t be saved'}`]);
      shelf('waiting', (shelf('waiting') || []).slice(1));
    }
  } finally { sending = false; }
  const q = shelf('waiting') || [], bad = shelf('refused') || [], el = $('#waiting') || $('main')?.insertAdjacentElement('afterbegin', Object.assign(document.createElement('div'), { id: 'waiting' })); if (!el) return;
  el.innerHTML = (q.length ? warn(`No signal. ${many(q.length, 'thing')} waiting to go in`, `<div class="small">${q.map(x => h(x.name)).join('<br>')}</div>`) : '') + (bad.length ? warn('This didn\'t go in', `<div class="small">${bad.map(h).join('<br>')}</div><button type="button" class="quiet" data-seen>OK</button>`) : '');
}

function marked() {
  const q = shelf('waiting') || [];
  for (const b of document.querySelectorAll('button[data-do]')) {
    const on = q.some(x => x.path === b.dataset.do && JSON.stringify(x.body) === JSON.stringify(JSON.parse(b.dataset.body || '{}')));
    if (on && !b.disabled) { b.dataset.said = b.textContent; b.textContent = 'Waiting to go in'; b.disabled = true; } else if (!on && 'said' in b.dataset) { b.textContent = b.dataset.said; delete b.dataset.said; b.disabled = false; }
  }
}

// Any list of more than 12 gets a box to find one in it, by itself: nothing to write for that.
const inner = c => c.tagName === 'DETAILS' ? [...c.querySelectorAll('.card')].filter(x => x.parentElement.closest('.card') === c && x.tagName !== 'FORM') : [];
const wordsOf = c => { const x = c.cloneNode(true); x.querySelectorAll('form,button,select').forEach(y => y.remove()); return x.textContent.toLowerCase(); };
function finders(el) {
  const runs = [], ends = new Map(), taken = new Set();      // cards one after another; a fold at the end of them, like Older, belongs to the same list
  for (const c of el.querySelectorAll('.card')) { if (c.tagName === 'FORM' || taken.has(c) || (c.closest('.top') && !c.parentElement.closest('details'))) continue; const r = ends.get(c.previousElementSibling); if (r) { r.push(c); inner(c).forEach(x => taken.add(x)); } else runs.push([c]); ends.set(c, r || runs.at(-1)); }
  runs.forEach((run, n) => {
    if (run.slice(1).reduce((n, c) => n + (inner(c).length || 1), 1) < 13) return;
    let top = run[0].previousElementSibling; while (top && !/^H[23]$/.test(top.tagName)) top = top.previousElementSibling;
    run[0].insertAdjacentHTML('beforebegin', `<label class="find">Find<input type="search" name="find ${h(top?.textContent || n)}" autocomplete="off"></label>`);
    const box = run[0].previousElementSibling.lastElementChild; let all;
    box.sift = () => { all ??= run.map((c, i) => [c, wordsOf(c), i ? inner(c).map(x => [x, wordsOf(x)]) : []]); const q = box.value.toLowerCase().split(/\s+/).filter(Boolean), pairs = [...box.value.toLowerCase().matchAll(/(\p{L}{2,})\s+(\d+)(?!\S)/gu)].map(m => new RegExp(`${m[1]}\\W{0,3}${m[2]}(?!\\d)`)).filter(p => all.some(([, t, more]) => more.length ? more.some(([, w]) => p.test(w)) : p.test(t))), has = t => q.every(w => t.includes(w)) && pairs.every(p => p.test(t)); let any = !q.length;      // "trench 3" is that trench, not any with a 3 somewhere
      for (const [c, t, more] of all) { let hit = 0; for (const [x, w] of more) { x.hidden = !has(w); if (!x.hidden) hit++; } c.hidden = more.length ? !hit : !has(t); if (more.length && q.length && hit && !c.open) c.open = c.sought = true; else if (!q.length && c.sought) c.open = c.sought = false; any ||= !c.hidden; }
      box.setAttribute('aria-invalid', !any); };
    box.addEventListener('input', box.sift);
  });
}

// `when` in app.mjs: a box that only matters after another answer is out of the way, and isn't sent, until then.
function whens(f) { for (const w of f.querySelectorAll('[data-when]')) { const in7 = w.dataset.in, line = in7 && JSON.parse(w.closest('.row7').dataset.line || '{}'), on = [].concat(JSON.parse(w.dataset.when)).some(s => Object.entries(s).every(([o, v]) => { const x = f.elements[in7 ? `${in7}.${o}` : o], is = !x ? (line || JSON.parse(f.dataset.body || '{}'))[o] ?? '' : x.type === 'checkbox' ? String(x.checked) : x.value ?? ''; return [].concat(v).some(v => String(v) === String(is) || (in7 && v === false && !is)); })); w.hidden = !on; for (const x of w.querySelectorAll('input,select,textarea')) x.disabled = !on; } }
let timer;
export function say(text, bad, stay) {
  const m = $('#say') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'say', role: 'status' }));
  m.textContent = text; m.className = bad ? 'bad' : ''; m.hidden = !text;
  clearTimeout(timer); if (!stay) timer = setTimeout(() => { m.hidden = true; }, bad ? 9000 : 5000);     // what didn't get through stays on the screen till it has
}

// Shows html in a place without losing anything half typed, ticked or opened there. What was half typed on another tab waits in aside until you come back.
const aside = new Map();
export function draw(place, html) {
  const el = typeof place === 'string' ? $(place) : place; if (el.was === html) return;
  // A box is known by its form, what that form is about (data-body and hidden boxes) and its own name. If two still look the same, nothing is put back.
  const about = f => f ? [f.dataset.do, f.dataset.body, ...[...f.querySelectorAll('input[type=hidden]')].map(x => x.name + '=' + x.getAttribute('value'))].join('|') : '';
  const name = x => [about(x.closest('form')), x.name || x.id, /^(checkbox|radio)$/.test(x.type) ? x.getAttribute('value') : ''].join('|');
  const boxes = () => [...el.querySelectorAll('input,select,textarea')].filter(x => (x.name || x.id) && x.type !== 'hidden' && x.type !== 'file');
  const fold = d => d.id || [d.querySelector('summary')?.textContent, ...[...d.querySelectorAll('form')].map(about), ...[...d.querySelectorAll('[data-body]')].map(b => b.dataset.body)].join('|');
  const only = (list, key, k) => { const same = list.filter(x => key(x) === k); return same.length === 1 ? same[0] : null; };
  const typed = boxes().filter(x => x.touched || x === document.activeElement).map(x => [name(x), x.value, x.checked, x === document.activeElement, x.touched, x.selectionStart]);
  const open = [...el.querySelectorAll('details[open]')].map(fold), lines = new Map(); for (const k of [...typed.map(t => t[0]), ...aside.keys()]) { const m = k.match(/^(.*\|)([^|]+)\.(\d+)\.[^|]+\|[^|]*$/s); if (m) lines.set(m[1] + m[2], Math.max(lines.get(m[1] + m[2]) || 0, Number(m[3]) + 1)); }
  el.innerHTML = el.was = html; el.innerHTML = pics(html);
  // What's already at the top because it needs them isn't shown again further down.
  const at5 = '.warn, .top', top = new Set(), twice = []; for (const c of el.querySelectorAll('[data-e]')) { const up = c.closest(at5) && !c.parentElement.closest('details'); if (!top.has(c.dataset.e)) { if (up) top.add(c.dataset.e); } else if (!c.closest('.top details')) twice.push(c); }
  const lists5 = new Map(); for (const c of twice) { const k = c.parentElement; if (!c.closest(at5) && !k.closest('details')) { let q = c.previousElementSibling; while (q && !/^H[23]$/.test(q.tagName)) q = q.previousElementSibling; lists5.has(q) ? lists5.get(q)[1]++ : lists5.set(q, [c, 1]); } }
  for (const [q, [c, n]] of lists5) (q || c).insertAdjacentHTML(q ? 'afterend' : 'beforebegin', `<p class="small">${n > 1 ? `${n} of them are` : 'One of them is'} at the top of this page.</p>`); twice.forEach(c => c.remove());
  finders(el); for (const s of lines.size ? el.querySelectorAll('.rows:has([data-more])') : []) while (s.querySelectorAll('.row7').length < (lines.get(`${about(s.closest('form'))}|${s.dataset.rows}`) || 0)) more7(s);
  for (const f of el.querySelectorAll('form')) whens(f);
  for (const k of open) { const d = only([...el.querySelectorAll('details')], fold, k); if (d) d.open = true; }
  for (const [k, value, checked, here, touched, at] of typed) {
    const x = only(boxes(), name, k); if (!x) { if (touched) aside.set(k, [value, checked]); continue; }
    if (touched) { x.touched = true; if (/^(checkbox|radio)$/.test(x.type)) x.checked = checked; else x.value = value; }
    if (here) { x.focus(); if (at != null) x.setSelectionRange(at, at); }
  }
  for (const [k, [value, checked]] of aside) {
    const x = only(boxes(), name, k); if (!x) continue; aside.delete(k); if (x.touched) continue;
    x.touched = true; if (/^(checkbox|radio)$/.test(x.type)) x.checked = checked; else x.value = value;
    for (let d = x.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  }
  for (const x of el.querySelectorAll('.find input')) if (x.value) x.sift();
  if (typed.length) for (const f of el.querySelectorAll('form')) whens(f);
}

// start(show): show() asks for the data and draws the page. It runs at the start, after every save, on coming back to the page, and every 15 seconds.
// <form data-do="/book" data-done="Booked."> sends its named boxes. <button data-do="/cancel" data-body='{"id":3}' data-sure="Cancel it?"> sends its body.
export function start(show) {
  const again = async () => { await catchUp(); await show().catch(e => { if (e.quiet) return; if (e.constructor === Error) return say(e.message, true); say(`This screen broke. Ask Claude to fix it: ${e.message}`, true); setTimeout(() => { throw e; }); }); marked(); };
  const send = async (el, body) => {
    if (el.busy || (el.dataset.sure && !confirm(el.dataset.sure))) return;
    if (looks.has(el.dataset.do)) { ask(el.dataset.do, body); return again(); }
    el.busy = true;
    try {
      const typed = el.tagName === 'FORM' ? [...el.elements].filter(x => x.name && x.type !== 'hidden' && x.type !== 'checkbox' && x.type !== 'file' && !x.matches('.pic4') && x.value).map(x => x.tagName === 'SELECT' ? x.selectedOptions[0]?.textContent : x.value).slice(0, 4).join(', ') : '';
      const back = await call(el.dataset.do, body, [typed, [[...(el.closest('.card')?.querySelectorAll('h2,h3,b') || [])].find(b => !b.closest('.warn'))?.textContent, el.tagName === 'FORM' ? $('button:not([type])', el)?.textContent : el.textContent].filter(Boolean).join(', ')].filter(Boolean).join(': '));
      late5.delete(el.dataset.do + el.dataset.body); if (el.tagName === 'FORM') { for (const x of el.elements) x.touched = false; less7(el); el.reset(); }
      say(back.say || el.dataset.done || 'Saved.');
    } catch (e) { say(e.message, true, e.lost); if (e.lost) return; } finally { el.busy = false; }
    await again();
  };
  document.addEventListener('input', e => { for (const x of e.target.form?.elements || [e.target]) x.touched = true; });   // a form someone has started is kept whole, choices too
  document.addEventListener('change', async e => { const f = e.target; if (f.matches('select') && /^other4m?$/.test(f.value)) { const cash = f.value === 'other4m', n = document.createElement('input'); Object.assign(n, cash ? { type: 'text', inputMode: 'decimal', name: f.name, required: true, touched: true, onchange: () => { if (/^\s*\d+\s*$/.test(n.value)) n.value = `${n.value.trim()}.00`; } } : { type: 'number', min: 0, max: 999, name: f.name, required: true, touched: true }); f.replaceWith(n); n.focus(); return; } if (f.type === 'file' && f.nextElementSibling?.matches('.pic4')) { const to = f.nextElementSibling, go = f.form?.querySelector('button:not([type])'); try { if (go) go.disabled = true; to.value = f.files[0] ? await small4(f.files[0]) : ''; to.touched = true; shown4(to); } catch { f.value = ''; say('That picture couldn\'t be read. Try another one.', true); } finally { if (go) go.disabled = false; } } if (f.form) { whens(f.form); ask5(f.form, again); } });
  document.addEventListener('submit', e => {
    const f = e.target; if (!f.dataset.do) return; e.preventDefault();
    send(f, { ...given5(f), ...JSON.parse(e.submitter?.dataset.with || '{}') });
  });
  let was = {};   // the last tap: a second one in the same spot, straight after, is a double tap, whatever has slid under the finger since
  document.addEventListener('click', e => { const b = e.target.closest('button[data-do]'); if (!b) return; e.preventDefault();
    const now = { at: Date.now(), x: e.clientX, y: e.clientY }, twice = (now.x || now.y) && now.at - was.at < 900 && Math.hypot(now.x - was.x, now.y - was.y) < 12; was = now; if (!twice) send(b, JSON.parse(b.dataset.body || '{}')); });
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-tab]'), c = e.target.closest('[data-copy]');
    if (t) location.hash = t.dataset.tab;
    const turn = e.target.closest('[data-turn]'); if (turn) { try { sessionStorage.setItem('turn', turn.dataset.turn); } catch {} again(); }
    if (c) try { await navigator.clipboard.writeText(c.dataset.copy); say('Copied.'); } catch { prompt('Copy this', c.dataset.copy); }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-more]'); if (!b) return; const x = more7(b.closest('.rows')).querySelector('input,select,textarea'); for (const y of b.form?.elements || []) y.touched = true; x?.focus(); });
  document.addEventListener('toggle', e => { const f = e.target.open && e.target.querySelector?.(':scope > form[data-do="/record/change"]'); if (f && !late5.has(f.dataset.do + f.dataset.body)) ask5(f, again); }, true);      // what goes by the rest of it is there as soon as it's opened
  document.addEventListener('click', e => { if (e.target.closest('[data-seen]')) { shelf('refused', []); again(); } });
  addEventListener('online', again); addEventListener('hashchange', again);
  let away = 0; const now4 = () => { try { sessionStorage.removeItem('turn'); } catch {} }; now4();      // it opens on this week, not on the old one they looked at last
  document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (Date.now() - away > 6e5) now4(); again(); });
  setInterval(() => { if (!document.hidden) again(); }, 15000);
  // Someone's own link signs them in, then the code goes from the address.
  const mine = new URLSearchParams(location.search).get('code');
  if (!mine) return again();
  history.replaceState(null, '', location.pathname + location.hash);
  call('/sign-in', { code: mine }).catch(e => say(e.message, true)).then(again);
}
