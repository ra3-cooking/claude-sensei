// The online version. Same rules, with everything kept in Cloudflare's own storage.
import { DurableObject } from 'cloudflare:workers';
import * as app from '../app.mjs';
import { run } from './core.mjs';
import first from './first.mjs';

const PART = 500_000;
export class Keep extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec('CREATE TABLE IF NOT EXISTS parts (n INTEGER PRIMARY KEY, v TEXT)');
    sql.exec('CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, type TEXT, bytes BLOB)');
    const box = {
      load: () => sql.exec('SELECT v FROM parts ORDER BY n').toArray().map(r => r.v).join('') || null,
      save: text => ctx.storage.transactionSync(() => {
        sql.exec('DELETE FROM parts');
        for (let i = 0; i * PART < text.length; i++) sql.exec('INSERT INTO parts VALUES (?, ?)', i, text.slice(i * PART, (i + 1) * PART));
      }),
      keep: (id, type, bytes) => sql.exec('INSERT INTO files VALUES (?, ?, ?)', id, type, bytes),
      file: id => sql.exec('SELECT type, bytes FROM files WHERE id = ?', id).toArray()[0],
    };
    // The first time it goes online it starts with what was already on the computer.
    if (!box.load() && first.data) { box.save(first.data); for (const f of first.files) box.keep(f.id, f.type, Uint8Array.from(atob(f.bytes), c => c.charCodeAt(0))); }
    this.answer = run(app, box);
  }
  fetch(req) { return this.answer(req); }
}
export default { fetch: (req, env) => { const h = new Headers(req.headers); h.set('x-far', '1'); return env.KEEP.getByName('app').fetch(new Request(req, { headers: h })); } };
