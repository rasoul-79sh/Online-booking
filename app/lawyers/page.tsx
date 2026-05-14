import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function LawyersPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  // گرفتن همه دسته‌بندی‌ها برای فیلتر
  const categories = await prisma.category.findMany();

  // ساخت شرط فیلتر
  const where = category
    ? {
        categories: {
          some: {
            slug: category,
          },
        },
      }
    : {};

  // گرفتن وکلا با ارتباطات
  const lawyers = await prisma.lawyer.findMany({
    where,
    include: {
      categories: true,
      reviews: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">لیست وکلا</h1>

      {/* فیلتر دسته‌بندی */}
      <div className="mb-8 flex flex-wrap gap-2 justify-center">
        <Link
          href="/lawyers"
          className={`px-4 py-2 rounded-full border transition ${
            !category
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
          }`}
        >
          همه
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/lawyers?category=${cat.slug}`}
            className={`px-4 py-2 rounded-full border transition ${
              category === cat.slug
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {cat.title}
          </Link>
        ))}
      </div>

      {/* لیست وکلا */}
      {lawyers.length === 0 ? (
        <p className="text-center text-gray-500">هیچ وکیلی یافت نشد.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lawyers.map((lawyer) => (
            <LawyerCard key={lawyer.id} lawyer={lawyer} />
          ))}
        </div>
      )}
    </div>
  );
}

// کامپوننت کارت وکیل
function LawyerCard({ lawyer }: { lawyer: any }) {
  const avgRating =
    lawyer.reviews.length > 0
      ? (
          lawyer.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) /
          lawyer.reviews.length
        ).toFixed(1)
      : "بدون امتیاز";

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition border border-gray-100">
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-600">
            {lawyer.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{lawyer.name}</h2>
            <div className="flex gap-2 mt-1">
              {lawyer.categories.map((cat: any) => (
                <span
                  key={cat.id}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
                >
                  {cat.title}
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="text-gray-600 mb-4 line-clamp-3">{lawyer.bio}</p>

        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-500">
            {lawyer.experience} سال سابقه
          </span>
          <span className="text-sm font-bold text-blue-600">
            {lawyer.hourlyRate.toLocaleString()} تومان/ساعت
          </span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-yellow-500">★</span>
          <span className="text-sm text-gray-600">{avgRating}</span>
        </div>

        <Link
          href={`/lawyers/${lawyer.id}`}
          className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          مشاهده پروفایل
        </Link>
      </div>
    </div>
  );
}