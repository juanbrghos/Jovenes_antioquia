import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  await requireAdmin();
  const body = await request.json();
  const data: Record<string, unknown> = {};
  if (body.name) data.name = body.name;
  if (body.username) data.username = body.username;
  if (body.role) data.role = body.role;
  if (body.sede) data.sede = body.sede;
  if (typeof body.isTreasurer === "boolean") data.isTreasurer = body.isTreasurer;
  if (body.password) data.passwordHash = await bcrypt.hash(body.password, 12);
  const user = await prisma.user.update({ where: { id: params.id }, data });
  return NextResponse.json({ id: user.id });
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  await requireAdmin();
  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
