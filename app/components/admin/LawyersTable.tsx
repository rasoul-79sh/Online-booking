"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

type Lawyer = {
  id: string;
  name: string;
  bio: string | null;
  hourlyRate: number;
  experience: number;
  isActive: boolean;
  categories: { id: string; title: string }[];
};

export function LawyersTable({ lawyers }: { lawyers: Lawyer[] }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`آیا از حذف «${name}» اطمینان دارید؟`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/lawyers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در حذف");
      toast.success("وکیل حذف شد.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setDeletingId(null);
    }
  }

  if (lawyers.length === 0) {
    return <p className="text-gray-500">هنوز وکیلی ثبت نشده است.</p>;
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-right py-3 px-4">نام</th>
            <th className="text-right py-3 px-4">دسته‌ها</th>
            <th className="text-right py-3 px-4">نرخ/ساعت</th>
            <th className="text-right py-3 px-4">سابقه</th>
            <th className="text-right py-3 px-4">وضعیت</th>
            <th className="text-right py-3 px-4">عملیات</th>
          </tr>
        </thead>
        <tbody>
          {lawyers.map((l) => (
            <tr key={l.id} className="border-t border-gray-200">
              <td className="py-3 px-4 font-medium">{l.name}</td>
              <td className="py-3 px-4 text-sm text-gray-600">
                {l.categories.map((c) => c.title).join("، ") || "—"}
              </td>
              <td className="py-3 px-4">{l.hourlyRate.toLocaleString()} تومان</td>
              <td className="py-3 px-4">{l.experience} سال</td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    l.isActive ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {l.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="py-3 px-4 flex gap-2">
                <Link
                  href={`/lawyers/${l.id}`}
                  className="text-blue-600 hover:underline text-sm"
                >
                  مشاهده
                </Link>
                <Link
                  href={`/admin/lawyers/${l.id}/edit`}
                  className="text-amber-600 hover:underline text-sm"
                >
                  ویرایش
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(l.id, l.name)}
                  disabled={deletingId === l.id}
                  className="text-red-600 hover:underline text-sm disabled:opacity-50"
                >
                  {deletingId === l.id ? "در حال حذف..." : "حذف"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
