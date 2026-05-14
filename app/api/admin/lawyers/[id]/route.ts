import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(session: { user?: { role?: string } } | null) {
  return session?.user?.role === "ADMIN";
}

/** PATCH /api/admin/lawyers/[id] — ویرایش وکیل */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, bio, hourlyRate, experience, isActive, categoryIds } = body as {
      name?: string;
      bio?: string;
      hourlyRate?: number;
      experience?: number;
      isActive?: boolean;
      categoryIds?: string[];
    };

    const lawyer = await prisma.lawyer.findUnique({ where: { id } });
    if (!lawyer) {
      return NextResponse.json({ error: "وکیل یافت نشد" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio?.trim() || null;
    if (hourlyRate !== undefined) updateData.hourlyRate = Number(hourlyRate);
    if (experience !== undefined) updateData.experience = Number(experience);
    if (isActive !== undefined) updateData.isActive = isActive;

    if (categoryIds !== undefined) {
      await prisma.lawyer.update({
        where: { id },
        data: {
          ...updateData,
          categories: {
            set: [],
            connect: categoryIds.map((cid: string) => ({ id: cid })),
          },
        },
        include: { categories: true },
      });
    } else {
      await prisma.lawyer.update({
        where: { id },
        data: updateData,
      });
    }

    const updated = await prisma.lawyer.findUnique({
      where: { id },
      include: { categories: true },
    });
    return NextResponse.json(updated);
  } catch (e) {
    console.error("Admin update lawyer:", e);
    return NextResponse.json({ error: "خطا در ویرایش" }, { status: 500 });
  }
}

/** DELETE /api/admin/lawyers/[id] — حذف وکیل */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const lawyer = await prisma.lawyer.findUnique({
      where: { id },
      include: { _count: { select: { appointments: true, reviews: true } } },
    });
    if (!lawyer) {
      return NextResponse.json({ error: "وکیل یافت نشد" }, { status: 404 });
    }
    if (lawyer._count.appointments > 0 || lawyer._count.reviews > 0) {
      return NextResponse.json(
        { error: "به‌دلیل وجود نوبت یا نظر، امکان حذف این وکیل نیست. ابتدا نوبت‌ها و نظرات را حذف یا منتقل کنید." },
        { status: 400 }
      );
    }

    await prisma.lawyer.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Admin delete lawyer:", e);
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 });
  }
}
