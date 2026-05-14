"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type AppointmentWithLawyer = {
  id: string;
  date: Date | string;
  duration: number;
  status: string;
  notes: string | null;
  lawyer: { id: string; name: string; hourlyRate: number };
};

interface AppointmentListProps {
  appointments: AppointmentWithLawyer[];
  showCancel: boolean;
}

const statusLabel: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  CANCELLED: "لغو شده",
  COMPLETED: "انجام شده",
};

function formatDate(d: Date | string) {
  const date = new Date(d);
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AppointmentList({ appointments, showCancel }: AppointmentListProps) {
  const router = useRouter();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  async function handleCancel(id: string) {
    if (!confirm("آیا از لغو این نوبت اطمینان دارید؟")) return;
    setCancellingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در لغو نوبت");
      toast.success("نوبت لغو شد.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <ul className="space-y-4">
      {appointments.map((apt) => (
        <li
          key={apt.id}
          className="border border-gray-200 rounded-lg p-4 flex flex-wrap justify-between items-start gap-2"
        >
          <div>
            <p className="font-medium">
              <Link href={`/lawyers/${apt.lawyer.id}`} className="text-blue-600 hover:underline">
                {apt.lawyer.name}
              </Link>
            </p>
            <p className="text-sm text-gray-600 mt-1">{formatDate(apt.date)}</p>
            <p className="text-sm text-gray-500">
              مدت: {apt.duration} ساعت — {(apt.lawyer.hourlyRate * apt.duration).toLocaleString()} تومان
            </p>
            {apt.notes && (
              <p className="text-sm text-gray-500 mt-1">یادداشت: {apt.notes}</p>
            )}
            <span
              className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                apt.status === "CANCELLED"
                  ? "bg-red-100 text-red-800"
                  : apt.status === "COMPLETED"
                  ? "bg-gray-100 text-gray-700"
                  : "bg-blue-100 text-blue-800"
              }`}
            >
              {statusLabel[apt.status] ?? apt.status}
            </span>
          </div>
          {showCancel && apt.status !== "CANCELLED" && apt.status !== "COMPLETED" && (
            <button
              type="button"
              onClick={() => handleCancel(apt.id)}
              disabled={cancellingId === apt.id}
              className="text-red-600 hover:text-red-700 text-sm border border-red-300 px-3 py-1 rounded hover:bg-red-50 disabled:opacity-50"
            >
              {cancellingId === apt.id ? "در حال لغو..." : "لغو نوبت"}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
