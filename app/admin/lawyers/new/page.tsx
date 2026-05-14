import { prisma } from "@/lib/prisma";
import { LawyerForm } from "@/app/components/admin/LawyerForm";
import Link from "next/link";

export default async function NewLawyerPage() {
  const categories = await prisma.category.findMany({
    orderBy: { title: "asc" },
  });

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/lawyers" className="text-blue-600 hover:underline">
          ← بازگشت به لیست وکلا
        </Link>
      </div>
      <h1 className="text-2xl font-bold mb-6">افزودن وکیل جدید</h1>
      <LawyerForm categories={categories} />
    </div>
  );
}
