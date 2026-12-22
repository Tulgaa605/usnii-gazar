import crypto from "crypto";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { execute, query, readJsonFile } from "@/lib/db";

type AdminRecord = { username: string; salt: string; hash: string };

function secret() {
  return process.env.SESSION_SECRET || "ug-session-secret-change-me";
}

function hashPassword(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export async function getAdmin(): Promise<AdminRecord> {
  const rows = await query<RowDataPacket[]>("SELECT username, salt, hash FROM admin_users LIMIT 1");
  if (rows[0]) return { username: rows[0].username, salt: rows[0].salt, hash: rows[0].hash };

  const saved = readJsonFile<AdminRecord>("admin.json");
  const salt = saved?.salt || crypto.randomBytes(16).toString("hex");
  const username = saved?.username || process.env.ADMIN_USER || "admin";
  const hash = saved?.hash || hashPassword(process.env.ADMIN_PASSWORD || "water2026", salt);
  const data = { username, salt, hash };
  await saveAdmin(data);
  return data;
}

export async function saveAdmin(data: AdminRecord) {
  await execute("DELETE FROM admin_users");
  await execute("INSERT INTO admin_users (username, salt, hash) VALUES (?, ?, ?)", [data.username, data.salt, data.hash]);
}

export function checkPassword(password: string, salt: string, hash: string) {
  const check = hashPassword(password, salt);
  const a = Buffer.from(check, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createToken(username: string) {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string | undefined) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp?: number };
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAuthed() {
  const jar = await cookies();
  return verifyToken(jar.get("ug_session")?.value);
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};
