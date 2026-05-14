import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [
    lawyersCount,
    usersCount,
    appointmentsCount,
    pendingCount,
    activeLawyersCount,
  ] = await Promise.all([
    prisma.lawyer.count(),
    prisma.user.count(),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { status: "PENDING" } }),
    prisma.lawyer.count({ where: { isActive: true } }),
  ]);

  const cards = [
    { title: "کل وکلا", value: lawyersCount, href: "/admin/lawyers", color: "bg-blue-500" },
    { title: "وکلا فعال", value: activeLawyersCount, href: "/admin/lawyers", color: "bg-green-500" },
    { title: "کاربران", value: usersCount, href: "/admin/users", color: "bg-purple-500" },
    { title: "کل نوبت‌ها", value: appointmentsCount, href: "/admin/appointments", color: "bg-amber-500" },
    { title: "نوبت‌های در انتظار تأیید", value: pendingCount, href: "/admin/appointments?status=PENDING", color: "bg-orange-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">داشبورد مدیریت</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className={`${card.color} text-black rounded-xl p-6 hover:opacity-90 transition shadow`}
          >
            <p className="text-white/90 text-sm">{card.title}</p>
            <p className="text-3xl font-bold mt-2">{card.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/admin/lawyers/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          افزودن وکیل جدید
        </Link>
        <Link
          href="/admin/appointments"
          className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700"
        >
          مدیریت نوبت‌ها
        </Link>
      </div>
    </div>
  );
}
