import { LIMITS, type ChatMessage } from "@parrot/protocol";

/**
 * One room's persistent state in the Durable Object's SQLite storage: the newest
 * messages, each `sub`'s read mark and the last-activity time.
 * Message ids sort lexicographically in send order, so "after the read mark" is `id > mark`.
 */
export class RoomStore {
  constructor(private readonly sql: SqlStorage) {
    sql.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        body TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reads (
        sub TEXT PRIMARY KEY,
        up_to TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value INTEGER NOT NULL
      );
    `);
  }

  /** Stores a message (without `clientId`) and drops all but the newest `LIMITS.history`. */
  append(msg: ChatMessage): void {
    const { id, user, text, ts } = msg;
    this.sql.exec(
      "INSERT INTO messages (id, user_id, body) VALUES (?, ?, ?)",
      id,
      user.id,
      JSON.stringify({ id, user, text, ts }),
    );
    this.sql.exec(
      "DELETE FROM messages WHERE id NOT IN (SELECT id FROM messages ORDER BY id DESC LIMIT ?)",
      LIMITS.history,
    );
  }

  /** Oldest first. */
  history(): ChatMessage[] {
    return this.sql
      .exec<{ body: string }>("SELECT body FROM messages ORDER BY id ASC")
      .toArray()
      .map((r) => JSON.parse(r.body) as ChatMessage);
  }

  newestId(): string | null {
    const rows = this.sql
      .exec<{ id: string }>("SELECT id FROM messages ORDER BY id DESC LIMIT 1")
      .toArray();
    return rows[0]?.id ?? null;
  }

  /** Read marks only move forward (two tabs may report in any order). */
  setRead(sub: string, upTo: string): void {
    this.sql.exec(
      `INSERT INTO reads (sub, up_to) VALUES (?, ?)
       ON CONFLICT(sub) DO UPDATE SET up_to = max(up_to, excluded.up_to)`,
      sub,
      upTo,
    );
  }

  /** Messages from others after `sub`'s read mark (all of them without a mark). */
  unreadFor(sub: string): number {
    const mark =
      this.sql
        .exec<{ up_to: string }>("SELECT up_to FROM reads WHERE sub = ?", sub)
        .toArray()[0]?.up_to ?? "";
    return this.sql
      .exec<{ n: number }>(
        "SELECT COUNT(*) AS n FROM messages WHERE id > ? AND user_id != ?",
        mark,
        sub,
      )
      .one().n;
  }

  touch(now = Date.now()): void {
    this.sql.exec(
      `INSERT INTO meta (key, value) VALUES ('last_activity', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      now,
    );
  }

  lastActivity(): number | null {
    const rows = this.sql
      .exec<{
        value: number;
      }>("SELECT value FROM meta WHERE key = 'last_activity'")
      .toArray();
    return rows[0]?.value ?? null;
  }

  wipe(): void {
    this.sql.exec("DELETE FROM messages; DELETE FROM reads; DELETE FROM meta;");
  }
}
