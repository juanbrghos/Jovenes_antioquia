import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, username: true, role: true, sede: true, isTreasurer: true, createdAt: true },
  });
  return NextResponse.json(users);
}

export async function POST(request: NextRequest) {
  await requireAdmin();
  const body = await request.json();
  if (!body.name || !body.username || !body.password) return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  const passwordHash = await bcrypt.hash(body.password, 12);
  try {
    const user = await prisma.user.create({
      data: {
        name: body.name,
        username: body.username,
        passwordHash,
        role: body.role === "ADMIN" ? "ADMIN" : "LIDER",
        sede: body.sede || "NINGUNA",
        isTreasurer: Boolean(body.isTreasurer),
      },
    });
    return NextResponse.json({ id: user.id }, { status: 201 });
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "El usuario ya existe" }, { status: 409 });
    }
    throw error;
  }
}
