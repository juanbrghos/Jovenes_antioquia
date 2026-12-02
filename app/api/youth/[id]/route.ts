import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  await requireSession();
  const body = await request.json();
  const joven = await prisma.joven.update({
    where: { id: params.id },
    data: {
      ...(body.sede ? { sede: body.sede } : {}),
      ...(typeof body.notes === "string" ? { notes: body.notes } : {}),
    },
  });
  return NextResponse.json(joven);
}
