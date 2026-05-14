import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/reviews — ثبت یا به‌روزرسانی نظر و امتیاز برای یک وکیل
 * هر کاربر فقط یک نظر per وکیل دارد؛ ارسال مجدد همان نظر را آپدیت می‌کند.
 */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "برای ثبت نظر باید وارد شوید" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await req.json();
    const { lawyerId, rating, comment } = body as {
      lawyerId?: string;
      rating?: number;
      comment?: string;
    };

    if (!lawyerId || typeof lawyerId !== "string" || lawyerId.trim() === "") {
      return NextResponse.json(
        { error: "شناسه وکیل الزامی است" },
        { status: 400 }
      );
    }

    const numRating = typeof rating === "number" ? rating : Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { error: "امتیاز باید بین ۱ تا ۵ باشد" },
        { status: 400 }
      );
    }

    const lawyer = await prisma.lawyer.findUnique({
      where: { id: lawyerId },
    });
    if (!lawyer) {
      return NextResponse.json(
        { error: "وکیل یافت نشد" },
        { status: 404 }
      );
    }

    const commentStr =
      comment != null && typeof comment === "string"
        ? comment.trim().slice(0, 2000)
        : null;

    const existing = await prisma.review.findFirst({
      where: { userId, lawyerId },
    });

    if (existing) {
      await prisma.review.update({
        where: { id: existing.id },
        data: { rating: numRating, comment: commentStr },
      });
      return NextResponse.json({
        ok: true,
        message: "نظر شما به‌روزرسانی شد",
      });
    }

    await prisma.review.create({
      data: {
        userId,
        lawyerId,
        rating: numRating,
        comment: commentStr,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "نظر شما با موفقیت ثبت شد",
    });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت نظر" },
      { status: 500 }
    );
  }
}
