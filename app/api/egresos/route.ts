import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const egresoSchema = z.object({
  title: z.string().trim().min(1, "El concepto es obligatorio"),
  reason: z.string().trim().min(1, "El motivo es obligatorio"),
  expenseDate: z.string().min(1).pipe(z.coerce.date()),
  amount: z.coerce.number().finite().positive(),
});

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Autenticación requerida" }, { status: 401 });
  const egresos = await prisma.egreso.findMany({
    include: { createdBy: { select: { name: true, username: true } } },
    orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(egresos);
}

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Autenticación requerida" }, { status: 401 });
  if (user.role !== "ADMIN" && !user.isTreasurer) {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es válido" }, { status: 400 });
  }
  const parsed = egresoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos inválidos" }, { status: 400 });
  }

  const egreso = await prisma.egreso.create({
    data: { ...parsed.data, createdById: user.id },
    include: { createdBy: { select: { name: true, username: true } } },
  });
  return NextResponse.json(egreso, { status: 201 });
}
