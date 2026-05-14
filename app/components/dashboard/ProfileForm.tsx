"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface ProfileFormProps {
  userId: string;
  defaultName: string;
  defaultPhone: string;
  email: string;
}

/**
 * فرم ویرایش نام و شماره تلفن.
 * ایمیل فقط نمایش داده می‌شود (تغییر ایمیل نیاز به منطق جدا دارد).
 */
export function ProfileForm({
  userId,
  defaultName,
  defaultPhone,
  email,
}: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() || null, phone: phone.trim() || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ذخیره");
      toast.success("اطلاعات ذخیره شد.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">ایمیل</label>
        <input
          type="email"
          value={email}
          disabled
          className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 text-gray-600"
        />
        <p className="text-xs text-gray-500 mt-1">ایمیل قابل تغییر نیست.</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">نام</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
          placeholder="نام شما"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">شماره تماس</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </button>
    </form>
  );
}
