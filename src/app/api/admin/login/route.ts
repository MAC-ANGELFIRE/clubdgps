import { NextResponse } from "next/server";
import { isValidAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isValidAdmin(String(body?.password ?? ""))) {
    return NextResponse.json({ ok: false, error: "Contraseña incorrecta" }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
