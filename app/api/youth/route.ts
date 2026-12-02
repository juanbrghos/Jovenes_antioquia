import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { saturdayDistance } from "@/lib/dates";

export async function GET(request: NextRequest) {
  await requireSession();
  const search = request.nextUrl.searchParams.get("search")?.trim() || "";
  const sede = request.nextUrl.searchParams.get("sede");
  const jovenes = await prisma.joven.findMany({
    where: {
      ...(sede && sede !== "TODOS" ? { sede: sede as never } : {}),
      ...(search ? { OR: [{ fullName: { contains: search, mode: "insensitive" } }, { personalPhone: { contains: search } }] } : {}),
    },
    include: { asistencias: { orderBy: { date: "desc" } } },
  });
  const mapped = jovenes.map((joven) => {
    const last = joven.asistencias[0]?.date ?? null;
    const absentSaturdays = saturdayDistance(last);
    const status = absentSaturdays >= 3 ? "CRITICO" : absentSaturdays >= 1 ? "ALERTA" : "CONSTANTE";
    return { ...joven, lastAttendance: last, attendanceCount: joven.asistencias.length, absentSaturdays, status };
  });
  mapped.sort((a, b) => b.absentSaturdays - a.absentSaturdays);
  return NextResponse.json(mapped);
}
