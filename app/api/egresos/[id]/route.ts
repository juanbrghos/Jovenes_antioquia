import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const egresoUpdateSchema = z.object({
  title: z.string().trim().min(1).optional(),
  reason: z.string().trim().min(1).optional(),
  expenseDate: z.string().min(1).pipe(z.coerce.date()).optional(),
  amount: z.coerce.number().finite().positive().optional(),
}).refine((data) => Object.keys(data).length > 0, "Debe indicar al menos un campo para actualizar");

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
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
  const parsed = egresoUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos inválidos" }, { status: 400 });
  }
  const exists = await prisma.egreso.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Egreso no encontrado" }, { status: 404 });

  const egreso = await prisma.egreso.update({
    where: { id: params.id },
    data: parsed.data,
    include: { createdBy: { select: { name: true, username: true } } },
  });
  return NextResponse.json(egreso);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Autenticación requerida" }, { status: 401 });
  if (user.role !== "ADMIN" && !user.isTreasurer) {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }
  const exists = await prisma.egreso.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Egreso no encontrado" }, { status: 404 });
  await prisma.egreso.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
