import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * PATCH /api/bookings/[id] — به‌روزرسانی نوبت (مثلاً لغو).
 * فقط صاحب نوبت می‌تواند آن را لغو کند.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "وارد شوید" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status } = body as { status?: string };

    if (status !== "CANCELLED") {
      return NextResponse.json(
        { error: "فقط لغو نوبت امکان‌پذیر است" },
        { status: 400 }
      );
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      return NextResponse.json({ error: "نوبت یافت نشد" }, { status: 404 });
    }

    if (appointment.userId !== session.user.id) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    if (appointment.status === "CANCELLED") {
      return NextResponse.json({ error: "این نوبت قبلاً لغو شده است" }, { status: 400 });
    }

    await prisma.appointment.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Booking cancel error:", e);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
