import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ProfileForm } from "../components/dashboard/ProfileForm";
import { AppointmentList } from "../components/dashboard/AppointmentList";

/**
 * داشبورد کاربر — فقط برای کاربران واردشده.
 * اگر session نباشد به /login با callbackUrl=/dashboard ریدایرکت می‌شود.
 */
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=" + encodeURIComponent("/dashboard"));
  }

  const userId = session.user.id;

  const [user, appointments] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, phone: true, createdAt: true },
    }),
    prisma.appointment.findMany({
      where: { userId },
      include: {
        lawyer: { select: { id: true, name: true, hourlyRate: true } },
      },
      orderBy: { date: "desc" },
    }),
  ]);

  if (!user) {
    redirect("/login?callbackUrl=" + encodeURIComponent("/dashboard"));
  }

  const now = new Date();
  const activeAppointments = appointments.filter(
    (a) => a.status !== "CANCELLED" && a.status !== "COMPLETED" && a.date >= now
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === "COMPLETED" || a.status === "CANCELLED" || a.date < now
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-8">پنل کاربری</h1>

      {/* بخش اطلاعات حساب */}
      <section className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">اطلاعات حساب</h2>
        <ProfileForm
          userId={user.id}
          defaultName={user.name ?? ""}
          defaultPhone={user.phone ?? ""}
          email={user.email}
        />
      </section>

      {/* نوبت‌های فعال (آینده و در انتظار/تأیید) */}
      <section className="bg-white rounded-xl shadow-md p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">نوبت‌های فعال</h2>
        {activeAppointments.length === 0 ? (
          <p className="text-gray-500">نوبت فعالی ندارید.</p>
        ) : (
          <AppointmentList
            appointments={activeAppointments}
            showCancel
          />
        )}
        <p className="text-sm text-gray-500 mt-2">
          <Link href="/lawyers" className="text-blue-600 hover:underline">
            مشاهده وکلا و رزرو نوبت
          </Link>
        </p>
      </section>

      {/* نوبت‌های گذشته */}
      <section className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">نوبت‌های گذشته</h2>
        {pastAppointments.length === 0 ? (
          <p className="text-gray-500">نوبت گذشته‌ای ثبت نشده است.</p>
        ) : (
          <AppointmentList appointments={pastAppointments} showCancel={false} />
        )}
      </section>
    </div>
  );
}
