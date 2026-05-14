import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

/**
 * فقط کاربران با نقش ADMIN به مسیرهای /admin/* دسترسی دارند.
 * بقیه به صفحهٔ اصلی یا داشبورد ریدایرکت می‌شوند.
 */
export default async function AdminLayout({
  children,
}: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=" + encodeURIComponent("/admin"));
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-black-800 text-black">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/admin" className="font-bold">
            پنل مدیریت
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/admin" className="hover:underline">
              داشبورد
            </Link>
            <Link href="/admin/lawyers" className="hover:underline">
              وکلا
            </Link>
            <Link href="/admin/appointments" className="hover:underline">
              نوبت‌ها
            </Link>
            <Link href="/admin/users" className="hover:underline">
              کاربران
            </Link>
            <Link href="/" className="text-gray-300 hover:text-white">
              بازگشت به سایت
            </Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
