import crypto from "crypto";
import { NextResponse } from "next/server";
import { checkPassword, getAdmin, isAuthed, saveAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const current = String(body.current || "");
  const next = String(body.next || "");
  if (next.length < 6) return NextResponse.json({ error: "Шинэ нууц үг хамгийн багадаа 6 тэмдэгт байна." }, { status: 400 });
  const admin = await getAdmin();
  if (!checkPassword(current, admin.salt, admin.hash)) {
    return NextResponse.json({ error: "Одоогийн нууц үг буруу байна." }, { status: 400 });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(next, salt, 32).toString("hex");
  await saveAdmin({ username: admin.username, salt, hash });
  return NextResponse.json({ ok: true, message: "Нууц үг солигдлоо." });
}
