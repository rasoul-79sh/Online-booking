import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** PATCH /api/admin/appointments/[id] — تأیید / لغو / انجام شده (ادمین) */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { status } = body as { status?: string };

    const allowed = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];
    if (!status || !allowed.includes(status)) {
      return NextResponse.json(
        { error: "وضعیت نامعتبر" },
        { status: 400 }
      );
    }

    const apt = await prisma.appointment.findUnique({ where: { id } });
    if (!apt) {
      return NextResponse.json({ error: "نوبت یافت نشد" }, { status: 404 });
    }

    await prisma.appointment.update({
      where: { id },
      data: { status },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Admin update appointment:", e);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
