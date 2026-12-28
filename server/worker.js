// Rafsan Rider on Cloudflare: the game's files come from its CDN; the room of five friends lives in one Durable Object.
import { DurableObject } from 'cloudflare:workers';
import { drives, exchange, table, TABLE } from './drive-room.js';
import { crews, CrewRoom } from './crew-room.js';

// a road for up to five friends: WebSockets that may sleep between two messages, and one stored record
export class CrewHall extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const tags = new WeakMap();
    this.room = new CrewRoom({
      now: () => Date.now(),
      load: () => ctx.storage.get('room'),
      save: r => r ? ctx.storage.put('room', r) : ctx.storage.deleteAll(),
      alarm: at => at ? ctx.storage.setAlarm(at) : ctx.storage.deleteAlarm(),
      sockets: () => ctx.getWebSockets(),
      tag: (ws, value) => {
        if (value) { tags.set(ws, value); ws.serializeAttachment(value); }
        if (!tags.has(ws)) tags.set(ws, ws.deserializeAttachment());
        return tags.get(ws);
      },
    });
  }
  async fetch() {
    const now = Date.now(), open = this.ctx.getWebSockets();
    // connections that never said who they are must not fill the hall
    for (const ws of open) { const t = this.room.io.tag(ws); if (!t?.uid && now - (t?.at ?? 0) > 15000) try { ws.close(4000, 'request'); } catch {} }
    if (open.length > 24) return new Response('full', { status: 429 });
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    this.room.io.tag(server, { at: now });
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, text) { return this.room.message(ws, text); }
  webSocketClose(ws) { return this.room.gone(ws); }
  webSocketError(ws) { return this.room.gone(ws); }
  alarm() { return this.room.tick(); }
}
// the private drive for two of version 2.0, for pages that are still open; forgotten a little over two hours after it was opened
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
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    return pathname === '/api/crew' ? crews(req, env.CREWS) : pathname === '/api/drive' ? drives(req, env.DRIVES) : env.ASSETS.fetch(req);
  },
};
