import Link from "next/link";

/**
 * فوتر — لینک‌ها و اطلاعات پایه؛ هماهنگ با طراحی سایت.
 */
export default function Footer() {
  return (
    <footer className="bg-slate-800 text-slate-300 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* برند و توضیح کوتاه */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                م
              </span>
              <span className="font-bold text-white text-lg">مشاوره حقوقی</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              دسترسی به وکلای متخصص و رزرو نوبت مشاوره آنلاین.
            </p>
          </div>

          {/* دسترسی سریع */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              دسترسی سریع
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="hover:text-white transition-colors text-sm">
                  خانه
                </Link>
              </li>
              <li>
                <Link href="/lawyers" className="hover:text-white transition-colors text-sm">
                  وکلا
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors text-sm">
                  ورود
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors text-sm">
                  ثبت‌نام
                </Link>
              </li>
            </ul>
          </div>

          {/* خدمات */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              خدمات
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>مشاوره حقوقی آنلاین</li>
              <li>رزرو نوبت با وکیل</li>
              <li>مشاوره در زمینه‌های تخصصی</li>
            </ul>
          </div>

          {/* تماس (placeholder) */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              تماس
            </h3>
            <p className="text-slate-400 text-sm">
              پشتیبانی: support@example.com
              <br />
              ساعات کاری: شنبه تا پنج‌شنبه
            </p>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} مشاوره حقوقی آنلاین. تمامی حقوق محفوظ است.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/" className="text-slate-500 hover:text-slate-300 transition-colors">
              قوانین و مقررات
            </Link>
            <Link href="/" className="text-slate-500 hover:text-slate-300 transition-colors">
              حریم خصوصی
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
