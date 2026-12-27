// Rafsan Rider on Cloudflare: the game's files come from its CDN; a private drive for two lives in one Durable Object.
import { DurableObject } from 'cloudflare:workers';
import { drives, exchange, table, TABLE } from './drive-room.js';

// one private drive for two cars; forgotten a little over two hours after it was opened
export class DriveRoom extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.db = table(ctx.storage.sql); }
  async fetch(req) {
    const { op } = await req.clone().json();
    if (!this.open && op === 'create') { await this.ctx.storage.setAlarm(Date.now() + 130 * 60 * 1000); this.ctx.storage.sql.exec(TABLE); this.open = true; }
    else if (!this.open) this.open = this.ctx.storage.sql.exec("SELECT 1 FROM sqlite_master WHERE name = 'private_drive'").toArray().length > 0;
    return this.open ? exchange(req, { DB: this.db }) : Response.json({ error: 'closed' }, { status: 403 });
  }
  async alarm() { this.open = false; await this.ctx.storage.deleteAll(); }
}
// the lobby of version 1. The class stays so that its stored accounts are not deleted; nothing calls it any more
export class RunoHub extends DurableObject { fetch() { return new Response('gone', { status: 410 }); } }

export default {
  async fetch(req, env) { return new URL(req.url).pathname === '/api/drive' ? drives(req, env.DRIVES) : env.ASSETS.fetch(req); },
};
