import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** GET /api/admin/stats — آمار کلی. فقط برای ADMIN */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const [
    lawyersCount,
    usersCount,
    appointmentsCount,
    pendingAppointmentsCount,
    activeLawyersCount,
  ] = await Promise.all([
    prisma.lawyer.count(),
    prisma.user.count(),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { status: "PENDING" } }),
    prisma.lawyer.count({ where: { isActive: true } }),
  ]);

  return NextResponse.json({
    lawyersCount,
    activeLawyersCount,
    usersCount,
    appointmentsCount,
    pendingAppointmentsCount,
  });
}
