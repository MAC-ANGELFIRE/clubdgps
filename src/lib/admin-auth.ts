import { NextResponse } from "next/server";

const ADMIN_PASS = process.env.ADMIN_PASSWORD ?? "Fire,987";

export function checkAdmin(req: Request) {
  const sent = req.headers.get("x-admin-pass") ?? "";
  if (sent !== ADMIN_PASS) {
    return NextResponse.json({ error: "Contraseña de administrador incorrecta" }, { status: 401 });
  }
  return null;
}

export function isValidAdmin(pass: string) {
  return pass === ADMIN_PASS;
}
