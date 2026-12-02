import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { username, password } = await request.json();
  if (!username || !password) return NextResponse.json({ error: "Usuario y contraseña requeridos" }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
  }
  await createSession({
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    sede: user.sede,
    isTreasurer: user.isTreasurer,
  });
  return NextResponse.json({ ok: true });
}
