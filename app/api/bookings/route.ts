import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/bookings — ایجاد نوبت جدید
 *
 * ۱. ابتدا session را چک می‌کنیم؛ اگر کاربر وارد نشده باشد 401 برمی‌گردانیم.
 * ۲. userId را از session.user.id می‌گیریم (دیگر از test-user-id استفاده نمی‌کنیم).
 * ۳. وکیل و تاریخ/مدت را اعتبارسنجی می‌کنیم.
 * ۴. تداخل زمانی با نوبت‌های قبلی همان وکیل را چک می‌کنیم.
 * ۵. نوبت را در جدول Appointment ذخیره می‌کنیم.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "برای رزرو نوبت باید وارد شوید" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await req.json();
    const { lawyerId, dateTime, duration, notes } = body as {
      lawyerId?: string;
      dateTime?: string;
      duration?: number;
      notes?: string;
    };

    if (!lawyerId || !dateTime || !duration) {
      return NextResponse.json(
        { error: "اطلاعات ناقص است (وکیل، تاریخ و مدت الزامی است)" },
        { status: 400 }
      );
    }

    const date = new Date(dateTime);
    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return NextResponse.json(
        { error: "تاریخ و زمان باید در آینده باشد" },
        { status: 400 }
      );
    }

    if (duration < 1 || duration > 8) {
      return NextResponse.json(
        { error: "مدت مشاوره باید بین ۱ تا ۸ ساعت باشد" },
        { status: 400 }
      );
    }

    const lawyer = await prisma.lawyer.findUnique({
      where: { id: lawyerId, isActive: true },
    });
    if (!lawyer) {
      return NextResponse.json(
        { error: "وکیل یافت نشد" },
        { status: 404 }
      );
    }

    const existingBooking = await prisma.appointment.findFirst({
      where: {
        lawyerId,
        date,
        status: { not: "CANCELLED" },
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        { error: "این زمان قبلاً رزرو شده است" },
        { status: 400 }
      );
    }

    const booking = await prisma.appointment.create({
      data: {
        userId,
        lawyerId,
        date,
        duration,
        notes: notes?.trim() || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "خطای سرور" },
      { status: 500 }
    );
  }
}
