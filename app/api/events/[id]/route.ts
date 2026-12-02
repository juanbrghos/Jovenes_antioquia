import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireSession();
  if (user.role !== "ADMIN" && !user.isTreasurer) return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  const body = await request.json();
  const event = await prisma.eventoRecaudacion.update({
    where: { id: params.id },
    data: {
      ...(body.title ? { title: body.title } : {}),
      ...(body.eventDate ? { eventDate: new Date(body.eventDate) } : {}),
      ...(body.amount !== undefined ? { amount: Number(body.amount) } : {}),
      ...(body.description !== undefined ? { description: body.description || null } : {}),
    },
  });
  return NextResponse.json(event);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireSession();
  if (user.role !== "ADMIN" && !user.isTreasurer) return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  await prisma.eventoRecaudacion.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
