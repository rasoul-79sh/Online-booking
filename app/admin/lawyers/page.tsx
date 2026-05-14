import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { LawyersTable } from "@/app/components/admin/LawyersTable";

export default async function AdminLawyersPage() {
  const lawyers = await prisma.lawyer.findMany({
    include: { categories: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">مدیریت وکلا</h1>
        <Link
          href="/admin/lawyers/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          افزودن وکیل
        </Link>
      </div>
      <LawyersTable lawyers={lawyers} />
    </div>
  );
}
