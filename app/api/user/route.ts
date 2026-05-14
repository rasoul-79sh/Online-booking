import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * PATCH /api/user — به‌روزرسانی نام و شماره تلفن کاربر.
 * فقط کاربر لاگین‌شده می‌تواند پروفایل خودش را ویرایش کند.
 */
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "وارد شوید" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone } = body as { name?: string | null; phone?: string | null };

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(name !== undefined && { name: name?.trim() || null }),
        ...(phone !== undefined && { phone: phone?.trim() || null }),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("User update error:", e);
    return NextResponse.json({ error: "خطا در ذخیره" }, { status: 500 });
  }
}
