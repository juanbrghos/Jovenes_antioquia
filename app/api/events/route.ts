import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function GET() {
  await requireSession();
  const events = await prisma.eventoRecaudacion.findMany({
    include: { createdBy: { select: { name: true } } },
    orderBy: { eventDate: "desc" },
  });
  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const user = await requireSession();
  if (user.role !== "ADMIN" && !user.isTreasurer) return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  const body = await request.json();
  if (!body.title || !body.eventDate || body.amount === undefined) return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  const event = await prisma.eventoRecaudacion.create({
    data: {
      title: body.title,
      eventDate: new Date(body.eventDate),
      amount: Number(body.amount),
      description: body.description || null,
      createdById: user.id,
    },
  });
  return NextResponse.json(event, { status: 201 });
}
