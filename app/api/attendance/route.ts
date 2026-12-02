import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { guatemalaDateKey } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search")?.trim() || "";
  const jovenes = await prisma.joven.findMany({
    where: search ? { OR: [{ fullName: { contains: search, mode: "insensitive" } }, { personalPhone: { contains: search } }] } : undefined,
    orderBy: { fullName: "asc" },
    take: 20,
  });
  return NextResponse.json(jovenes);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dateKey = guatemalaDateKey();
  if (body.jovenId) {
    try {
      await prisma.asistencia.create({ data: { jovenId: body.jovenId, dateKey } });
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        return NextResponse.json({ alreadyRegistered: true });
      }
      throw error;
    }
    return NextResponse.json({ ok: true });
  }
  if (!body.fullName || !body.age || !body.sede || !body.personalPhone || !body.tutorName || !body.tutorPhone || body.initialRating == null) {
    return NextResponse.json({ error: "Todos los campos obligatorios deben completarse" }, { status: 400 });
  }
  const joven = await prisma.joven.create({
    data: {
      fullName: body.fullName,
      age: Number(body.age),
      sede: body.sede,
      personalPhone: body.personalPhone,
      tutorName: body.tutorName,
      tutorPhone: body.tutorPhone,
      initialRating: Number(body.initialRating),
    },
  });
  await prisma.asistencia.create({ data: { jovenId: joven.id, dateKey } });
  return NextResponse.json({ ok: true, joven });
}
