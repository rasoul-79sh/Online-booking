import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(session: { user?: { role?: string } } | null) {
  return session?.user?.role === "ADMIN";
}

/** GET /api/admin/lawyers — لیست وکلا (ادمین) */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const lawyers = await prisma.lawyer.findMany({
    include: { categories: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(lawyers);
}

/** POST /api/admin/lawyers — ایجاد وکیل جدید */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { name, bio, hourlyRate, experience, isActive, categoryIds } = body as {
      name: string;
      bio?: string;
      hourlyRate: number;
      experience: number;
      isActive?: boolean;
      categoryIds?: string[];
    };

    if (!name?.trim() || hourlyRate == null || experience == null) {
      return NextResponse.json(
        { error: "نام، نرخ ساعتی و سابقه الزامی است" },
        { status: 400 }
      );
    }

    const lawyer = await prisma.lawyer.create({
      data: {
        name: name.trim(),
        bio: bio?.trim() || null,
        hourlyRate: Number(hourlyRate),
        experience: Number(experience),
        isActive: isActive !== false,
        categories: categoryIds?.length
          ? { connect: categoryIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: { categories: true },
    });
    return NextResponse.json(lawyer);
  } catch (e) {
    console.error("Admin create lawyer:", e);
    return NextResponse.json({ error: "خطا در ایجاد وکیل" }, { status: 500 });
  }
}
