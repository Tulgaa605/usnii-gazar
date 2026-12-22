import type { RowDataPacket } from "mysql2/promise";
import { execute, query, readJsonFile, withTransaction } from "@/lib/db";
import type { InboxMessage } from "./types";

async function ensureMessages() {
  const rows = await query<RowDataPacket[]>("SELECT COUNT(*) AS total FROM messages");
  if (Number(rows[0]?.total) > 0) return;
  const saved = readJsonFile<InboxMessage[]>("messages.json");
  if (!Array.isArray(saved) || saved.length === 0) return;
  await withTransaction(async (conn) => {
    for (const item of saved.slice(0, 200)) {
      await conn.query(
        "INSERT INTO messages (id, name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        [item.id, item.name, item.email, item.topic, item.body, item.createdAt],
      );
    }
  });
}

export async function getMessages(): Promise<InboxMessage[]> {
  await ensureMessages();
  const rows = await query<RowDataPacket[]>("SELECT id, name, email, topic, body, created_at FROM messages ORDER BY created_at DESC LIMIT 200");
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    topic: row.topic,
    body: row.body,
    createdAt: row.created_at,
  }));
}

export async function addMessage(item: InboxMessage) {
  await ensureMessages();
  await execute(
    "INSERT INTO messages (id, name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [item.id, item.name, item.email, item.topic, item.body, item.createdAt],
  );
  await execute(
    "DELETE FROM messages WHERE id NOT IN (SELECT id FROM (SELECT id FROM messages ORDER BY created_at DESC LIMIT 200) AS recent)",
  );
}

export async function deleteMessage(id: string) {
  await execute("DELETE FROM messages WHERE id = ?", [id]);
}
