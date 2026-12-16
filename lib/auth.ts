import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";

type AdminRecord = { username: string; salt: string; hash: string };

const adminPath = path.join(process.cwd(), "data", "admin.json");

function secret() {
  return process.env.SESSION_SECRET || "ug-session-secret-change-me";
}

function hashPassword(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export function getAdmin(): AdminRecord {
  if (!fs.existsSync(adminPath)) {
    const salt = crypto.randomBytes(16).toString("hex");
    const username = process.env.ADMIN_USER || "admin";
    const password = process.env.ADMIN_PASSWORD || "water2026";
    const data = { username, salt, hash: hashPassword(password, salt) };
    fs.mkdirSync(path.dirname(adminPath), { recursive: true });
    fs.writeFileSync(adminPath, JSON.stringify(data, null, 2), "utf8");
    return data;
  }
  return JSON.parse(fs.readFileSync(adminPath, "utf8")) as AdminRecord;
}

export function saveAdmin(data: AdminRecord) {
  fs.mkdirSync(path.dirname(adminPath), { recursive: true });
  fs.writeFileSync(adminPath, JSON.stringify(data, null, 2), "utf8");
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
