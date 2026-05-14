"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

type Category = { id: string; title: string };

type LawyerFormProps = {
  categories: Category[];
  lawyer?: {
    id: string;
    name: string;
    bio: string;
    hourlyRate: number;
    experience: number;
    isActive: boolean;
    categoryIds: string[];
  };
};

export function LawyerForm({ categories, lawyer }: LawyerFormProps) {
  const router = useRouter();
  const isEdit = !!lawyer;

  const [name, setName] = useState(lawyer?.name ?? "");
  const [bio, setBio] = useState(lawyer?.bio ?? "");
  const [hourlyRate, setHourlyRate] = useState(lawyer?.hourlyRate ?? 0);
  const [experience, setExperience] = useState(lawyer?.experience ?? 0);
  const [isActive, setIsActive] = useState(lawyer?.isActive ?? true);
  const [categoryIds, setCategoryIds] = useState<string[]>(lawyer?.categoryIds ?? []);
  const [loading, setLoading] = useState(false);

  function toggleCategory(id: string) {
    setCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("نام الزامی است");
      return;
    }
    setLoading(true);
    try {
      const body = {
        name: name.trim(),
        bio: bio.trim() || null,
        hourlyRate: Number(hourlyRate),
        experience: Number(experience),
        isActive,
        categoryIds,
      };
      const url = isEdit ? `/api/admin/lawyers/${lawyer.id}` : "/api/admin/lawyers";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا");
      toast.success(isEdit ? "وکیل به‌روز شد." : "وکیل اضافه شد.");
      router.push("/admin/lawyers");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4 bg-white p-6 rounded-xl shadow">
      <div>
        <label className="block text-sm font-medium mb-1">نام *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border rounded-lg px-3 py-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">بیوگرافی</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          className="w-full border rounded-lg px-3 py-2"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">نرخ ساعتی (تومان) *</label>
          <input
            type="number"
            value={hourlyRate || ""}
            onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
            min={0}
            required
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">سابقه (سال) *</label>
          <input
            type="number"
            value={experience || ""}
            onChange={(e) => setExperience(Number(e.target.value) || 0)}
            min={0}
            required
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
      </div>
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <span className="text-sm font-medium">وکیل فعال (در سایت نمایش داده شود)</span>
        </label>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">دسته‌بندی‌ها</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={categoryIds.includes(c.id)}
                onChange={() => toggleCategory(c.id)}
              />
              <span className="text-sm">{c.title}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex gap-2 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "افزودن وکیل"}
        </button>
        <Link
          href="/admin/lawyers"
          className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50"
        >
          انصراف
        </Link>
      </div>
    </form>
  );
}
