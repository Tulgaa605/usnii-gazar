import { NextResponse } from "next/server";
import { checkPassword, cookieOptions, createToken, getAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const username = String(body.username || "");
  const password = String(body.password || "");
  const admin = await getAdmin();
  if (username !== admin.username || !checkPassword(password, admin.salt, admin.hash)) {
    return NextResponse.json({ ok: false, error: "Нэвтрэх нэр эсвэл нууц үг буруу байна." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ug_session", createToken(admin.username), cookieOptions);
  return res;
}
