import { prisma } from "@/lib/prisma";
import { AppointmentsTable } from "@/app/components/admin/AppointmentsTable";

type SearchParams = { status?: string };

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { status } = await searchParams;

  const where =
    status && ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"].includes(status)
      ? { status }
      : {};

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      lawyer: { select: { id: true, name: true } },
    },
    orderBy: { date: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">مدیریت نوبت‌ها</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        <a
          href="/admin/appointments"
          className={`px-3 py-1 rounded ${
            !status ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          همه
        </a>
        <a
          href="/admin/appointments?status=PENDING"
          className={`px-3 py-1 rounded ${
            status === "PENDING" ? "bg-amber-600 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          در انتظار
        </a>
        <a
          href="/admin/appointments?status=CONFIRMED"
          className={`px-3 py-1 rounded ${
            status === "CONFIRMED" ? "bg-green-600 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          تأیید شده
        </a>
        <a
          href="/admin/appointments?status=CANCELLED"
          className={`px-3 py-1 rounded ${
            status === "CANCELLED" ? "bg-red-600 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          لغو شده
        </a>
        <a
          href="/admin/appointments?status=COMPLETED"
          className={`px-3 py-1 rounded ${
            status === "COMPLETED" ? "bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          انجام شده
        </a>
      </div>
      <AppointmentsTable appointments={appointments} />
    </div>
  );
}
