import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LawyerForm } from "@/app/components/admin/LawyerForm";
import Link from "next/link";

export default async function EditLawyerPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [lawyer, categories] = await Promise.all([
    prisma.lawyer.findUnique({
      where: { id },
      include: { categories: true },
    }),
    prisma.category.findMany({ orderBy: { title: "asc" } }),
  ]);

  if (!lawyer) notFound();

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/lawyers" className="text-blue-600 hover:underline">
          ← بازگشت به لیست وکلا
        </Link>
      </div>
      <h1 className="text-2xl font-bold mb-6">ویرایش وکیل: {lawyer.name}</h1>
      <LawyerForm
        categories={categories}
        lawyer={{
          id: lawyer.id,
          name: lawyer.name,
          bio: lawyer.bio ?? "",
          hourlyRate: lawyer.hourlyRate,
          experience: lawyer.experience,
          isActive: lawyer.isActive,
          categoryIds: lawyer.categories.map((c) => c.id),
        }}
      />
    </div>
  );
}
