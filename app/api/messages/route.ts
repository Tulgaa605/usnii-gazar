import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { addMessage, deleteMessage, getMessages } from "@/lib/messages";
import { uid } from "@/lib/slug";

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  return NextResponse.json(await getMessages());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const topic = String(body.topic || "Санал хүсэлт").trim();
  const text = String(body.body || "").trim();
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Нэрээ оруулна уу." }, { status: 400 });
  if (!email.includes("@") || email.length > 120) return NextResponse.json({ error: "И-мэйл буруу байна." }, { status: 400 });
  if (text.length < 5 || text.length > 4000) return NextResponse.json({ error: "Зурвасаа бичнэ үү." }, { status: 400 });
  try {
    await addMessage({ id: uid("msg"), name, email, topic: topic.slice(0, 80), body: text, createdAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Зурвас хадгалж чадсангүй. Дараа дахин оролдоно уу." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (id) await deleteMessage(id);
  return NextResponse.json({ ok: true });
}
