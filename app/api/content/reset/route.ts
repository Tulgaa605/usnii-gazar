import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { resetSite } from "@/lib/store";

export async function POST() {
  if (!(await isAuthed())) return NextResponse.json({ error: "Нэвтрээгүй байна." }, { status: 401 });
  return NextResponse.json(await resetSite());
}
