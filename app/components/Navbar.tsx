"use client";

/**
 * هدر/نوار بالا — طراحی شیک با دکمه‌ها و لینک‌های به‌روز
 */
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* لوگو / برند */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow">
              م
            </span>
            <span className="text-xl font-bold bg-gradient-to-l from-slate-800 to-slate-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-indigo-600 transition-all duration-300">
              مشاوره حقوقی
            </span>
          </Link>

          {/* ناو و دکمه‌ها */}
          <nav className="flex items-center gap-1 md:gap-2">
            <Link
              href="/"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 font-medium text-sm transition-colors"
            >
              خانه
            </Link>
            <Link
              href="/lawyers"
              className="px-3 py-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 font-medium text-sm transition-colors"
            >
              وکلا
            </Link>

            {status === "loading" && (
              <span className="px-3 py-2 text-slate-400 text-sm animate-pulse">
                در حال بارگذاری...
              </span>
            )}

            {status === "unauthenticated" && (
              <div className="flex items-center gap-2 mr-2 md:mr-0">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-slate-700 font-medium text-sm border border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200"
                >
                  ورود
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-l from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 hover:from-blue-500 hover:to-indigo-500 transition-all duration-200"
                >
                  ثبت‌نام
                </Link>
              </div>
            )}

            {status === "authenticated" && session?.user && (
              <div className="flex items-center gap-2">
                {session.user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="px-3 py-2 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 font-medium text-sm border border-amber-200/60 transition-colors"
                  >
                    پنل ادمین
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="px-3 py-2 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-slate-100 font-medium text-sm transition-colors"
                >
                  پنل من
                </Link>
                <span className="hidden sm:inline-block px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium border border-slate-200/60">
                  {session.user.name || session.user.email}
                </span>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="px-3 py-2 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 font-medium text-sm border border-transparent hover:border-red-200 transition-all duration-200"
                >
                  خروج
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
