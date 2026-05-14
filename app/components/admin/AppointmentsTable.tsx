"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

type Apt = {
  id: string;
  date: Date | string;
  duration: number;
  status: string;
  notes: string | null;
  user: { id: string; name: string | null; email: string };
  lawyer: { id: string; name: string };
};

const statusLabels: Record<string, string> = {
  PENDING: "در انتظار",
  CONFIRMED: "تأیید شده",
  CANCELLED: "لغو شده",
  COMPLETED: "انجام شده",
};

function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AppointmentsTable({ appointments }: { appointments: Apt[] }) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا");
      toast.success("وضعیت به‌روز شد.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setUpdatingId(null);
    }
  }

  if (appointments.length === 0) {
    return <p className="text-gray-500">نوبتی یافت نشد.</p>;
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-right py-3 px-4">کاربر</th>
            <th className="text-right py-3 px-4">وکیل</th>
            <th className="text-right py-3 px-4">تاریخ و زمان</th>
            <th className="text-right py-3 px-4">مدت</th>
            <th className="text-right py-3 px-4">وضعیت</th>
            <th className="text-right py-3 px-4">عملیات</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((apt) => (
            <tr key={apt.id} className="border-t border-gray-200">
              <td className="py-3 px-4">
                <p className="font-medium">{apt.user.name || "—"}</p>
                <p className="text-sm text-gray-500">{apt.user.email}</p>
              </td>
              <td className="py-3 px-4">
                <Link href={`/lawyers/${apt.lawyer.id}`} className="text-blue-600 hover:underline">
                  {apt.lawyer.name}
                </Link>
              </td>
              <td className="py-3 px-4 text-sm">{formatDate(apt.date)}</td>
              <td className="py-3 px-4">{apt.duration} ساعت</td>
              <td className="py-3 px-4">
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    apt.status === "PENDING"
                      ? "bg-amber-100 text-amber-800"
                      : apt.status === "CONFIRMED"
                      ? "bg-green-100 text-green-800"
                      : apt.status === "CANCELLED"
                      ? "bg-red-100 text-red-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {statusLabels[apt.status] ?? apt.status}
                </span>
              </td>
              <td className="py-3 px-4">
                {apt.status !== "CANCELLED" && apt.status !== "COMPLETED" && (
                  <div className="flex flex-wrap gap-1">
                    {apt.status !== "CONFIRMED" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(apt.id, "CONFIRMED")}
                        disabled={updatingId === apt.id}
                        className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded hover:bg-green-200 disabled:opacity-50"
                      >
                        تأیید
                      </button>
                    )}
                    {apt.status !== "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(apt.id, "CANCELLED")}
                        disabled={updatingId === apt.id}
                        className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded hover:bg-red-200 disabled:opacity-50"
                      >
                        لغو
                      </button>
                    )}
                    {apt.status !== "COMPLETED" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(apt.id, "COMPLETED")}
                        disabled={updatingId === apt.id}
                        className="text-xs bg-gray-200 text-gray-800 px-2 py-1 rounded hover:bg-gray-300 disabled:opacity-50"
                      >
                        انجام شد
                      </button>
                    )}
                  </div>
                )}
                {updatingId === apt.id && <span className="text-xs text-gray-500">...</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
