"use client";

/**
 * فرم ثبت/ویرایش نظر و امتیاز برای یک وکیل.
 * امتیاز ۱–۵ با ستاره، متن نظر اختیاری.
 */
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

interface ReviewFormProps {
  lawyerId: string;
  /** نظر قبلی کاربر (در صورت وجود) برای پیش‌پر کردن فرم */
  existingReview?: { rating: number; comment: string | null } | null;
}

const STARS = [1, 2, 3, 4, 5];

export default function ReviewForm({
  lawyerId,
  existingReview,
}: ReviewFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();
  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [loading, setLoading] = useState(false);

  const displayRating = hoverRating || rating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      toast.error("لطفاً امتیاز (۱ تا ۵ ستاره) را انتخاب کنید.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lawyerId,
          rating,
          comment: comment.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        toast.error("برای ثبت نظر باید وارد شوید");
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || "خطا در ثبت نظر");
      }
      toast.success(data.message ?? "نظر شما ثبت شد.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ثبت نظر");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="text-gray-500 py-2 text-sm">در حال بارگذاری...</div>
    );
  }

  if (status === "unauthenticated") {
    const loginUrl = `/login?callbackUrl=${encodeURIComponent(pathname || "/")}`;
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
        <p className="text-gray-700 text-sm mb-3">
          برای ثبت نظر و امتیاز باید وارد حساب خود شوید.
        </p>
        <div className="flex gap-2 justify-center flex-wrap">
          <Link
            href={loginUrl}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm transition"
          >
            ورود
          </Link>
          <Link
            href="/register"
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm transition"
          >
            ثبت‌نام
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          امتیاز شما (۱ تا ۵ ستاره)
        </label>
        <div className="flex gap-1" role="group" aria-label="امتیاز">
          {STARS.map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition"
              aria-pressed={rating === star}
              aria-label={`${star} ستاره`}
            >
              <span
                className={`text-2xl ${
                  star <= displayRating ? "text-yellow-500" : "text-gray-300"
                }`}
              >
                ★
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {displayRating ? `${displayRating} از ۵` : "کلیک کنید"}
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          متن نظر (اختیاری)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="تجربه خود از مشاوره با این وکیل را بنویسید..."
          rows={3}
          maxLength={2000}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
        />
        <p className="text-xs text-gray-500 mt-1">
          {comment.length} / ۲۰۰۰
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || rating < 1}
        className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
      >
        {loading ? "در حال ارسال..." : existingReview ? "به‌روزرسانی نظر" : "ثبت نظر"}
      </button>
    </form>
  );
}
