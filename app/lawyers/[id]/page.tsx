import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import BookingForm from "@/app/components/BookingForm";
import ReviewForm from "@/app/components/ReviewForm";

export default async function LawyerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;

  const lawyer = await prisma.lawyer.findUnique({
    where: { id },
    include: {
      categories: true,
      reviews: {
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!lawyer) {
    notFound();
  }

  const currentUserReview = userId
    ? lawyer.reviews.find((r) => r.user?.id === userId)
    : null;

  const avgRating =
    lawyer.reviews.length > 0
      ? (
          lawyer.reviews.reduce((sum, r) => sum + r.rating, 0) /
          lawyer.reviews.length
        ).toFixed(1)
      : "بدون امتیاز";

  return (
    <div className="container mx-auto px-4 py-8">
      {/* هدر پروفایل */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="w-32 h-32 rounded-full bg-blue-100 flex items-center justify-center text-4xl font-bold text-blue-600">
            {lawyer.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{lawyer.name}</h1>
            <div className="flex flex-wrap gap-2 mb-3">
              {lawyer.categories.map((cat) => (
                <span
                  key={cat.id}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  {cat.title}
                </span>
              ))}
            </div>
            <p className="text-gray-600 mb-4">{lawyer.bio}</p>
            <div className="flex flex-wrap gap-6">
              <div>
                <span className="text-sm text-gray-500">سابقه</span>
                <p className="font-semibold">{lawyer.experience} سال</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">نرخ مشاوره</span>
                <p className="font-semibold text-blue-600">
                  {lawyer.hourlyRate.toLocaleString()} تومان/ساعت
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">امتیاز</span>
                <p className="font-semibold flex items-center gap-1">
                  <span className="text-yellow-500">★</span> {avgRating}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* دو ستون: فرم رزرو و نظرات */}
      <div className="grid md:grid-cols-3 gap-8">
        {/* ستون راست: فرم رزرو */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">رزرو وقت مشاوره</h2>
            <BookingForm lawyerId={lawyer.id} hourlyRate={lawyer.hourlyRate} />
          </div>
        </div>

        {/* ستون چپ: نظرات */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">نظرات و امتیاز کاربران</h2>
            <div className="mb-6 pb-6 border-b border-gray-200">
              <ReviewForm
                lawyerId={lawyer.id}
                existingReview={
                  currentUserReview
                    ? {
                        rating: currentUserReview.rating,
                        comment: currentUserReview.comment,
                      }
                    : null
                }
              />
            </div>
            {lawyer.reviews.length === 0 ? (
              <p className="text-gray-500">هنوز نظری ثبت نشده است.</p>
            ) : (
              <div className="space-y-4">
                {lawyer.reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">
                        {review.user?.id === userId ? (
                          <span>شما</span>
                        ) : (
                          review.user?.name || "کاربر"
                        )}
                      </span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={
                              star <= review.rating
                                ? "text-yellow-500"
                                : "text-gray-300"
                            }
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    {review.comment ? (
                      <p className="text-gray-600 text-sm">{review.comment}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}