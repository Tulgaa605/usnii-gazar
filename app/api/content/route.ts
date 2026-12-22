import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getSite, saveSite } from "@/lib/store";
import type { SiteData } from "@/lib/types";

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  return NextResponse.json(await getSite());
}

export async function PUT(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  const data = await req.json().catch(() => null) as SiteData | null;
  if (!data?.settings || !Array.isArray(data.menus) || !Array.isArray(data.news)) {
    return NextResponse.json({ error: "Өгөгдлийн бүтэц дутуу." }, { status: 400 });
  }
  try {
    await saveSite(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Хадгалж чадсангүй.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
