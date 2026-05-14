import Link from "next/link";
import { prisma } from "@/lib/prisma";
import "./home.css";

export default async function Home() {
  const [categories, lawyersCount, appointmentsCount] = await Promise.all([
    prisma.category.findMany({ orderBy: { title: "asc" } }),
    prisma.lawyer.count({ where: { isActive: true } }),
    prisma.appointment.count({ where: { status: { not: "CANCELLED" } } }),
  ]);

  return (
    <div className="home-page min-h-screen">
      {/* هیرو */}
      <section className="hero-wrap">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="hero-title">
              مشاوره حقوقی آنلاین
              <span className="highlight">با بهترین وکلای ایران</span>
            </h1>
            <p className="hero-desc mb-10">
              بدون نیاز به مراجعه حضوری، با وکلای متخصص در زمینه‌های مختلف حقوقی ارتباط بگیرید و
              وقت مشاوره را آنلاین رزرو کنید.
            </p>
            <div className="hero-btns">
              <Link href="/lawyers" className="hero-btn-primary">
                مشاهده وکلا و رزرو نوبت
              </Link>
              <Link href="/register" className="hero-btn-secondary">
                ثبت‌نام رایگان
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* آمار */}
      <section className="stats-wrap">
        <div className="container mx-auto px-4">
          <div className="stats-grid">
            <div className="stat-item">
              <p className="stat-num blue">{lawyersCount.toLocaleString("fa-IR")}+</p>
              <p className="stat-label">وکیل متخصص</p>
            </div>
            <div className="stat-item">
              <p className="stat-num indigo">{categories.length.toLocaleString("fa-IR")}</p>
              <p className="stat-label">زمینه تخصصی</p>
            </div>
            <div className="stat-item">
              <p className="stat-num slate">{appointmentsCount.toLocaleString("fa-IR")}+</p>
              <p className="stat-label">مشاوره انجام‌شده</p>
            </div>
          </div>
        </div>
      </section>

      {/* دسته‌بندی‌های حقوقی */}
      <section className="categories-wrap">
        <div className="container mx-auto px-4">
          <div className="section-head">
            <h2 className="section-title">زمینه‌های تخصصی</h2>
            <p className="section-desc">
              وکلای ما در حوزه‌های مختلف حقوقی آماده پاسخگویی و مشاوره به شما هستند.
            </p>
          </div>
          <div className="category-grid">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/lawyers?category=${encodeURIComponent(cat.slug)}`}
                className="category-card"
              >
                <span className="icon">{cat.title.charAt(0)}</span>
                <span className="name">{cat.title}</span>
              </Link>
            ))}
          </div>
          <div className="section-cta">
            <Link href="/lawyers" className="link-btn">
              مشاهده همه وکلا
            </Link>
          </div>
        </div>
      </section>

      {/* مراحل کار */}
      <section className="steps-wrap">
        <div className="container mx-auto px-4">
          <div className="section-head">
            <h2 className="section-title">چطور مشاوره بگیریم؟</h2>
            <p className="section-desc">
              در چهار قدم ساده با وکیل مورد نظر خود مشاوره آنلاین داشته باشید.
            </p>
          </div>
          <div className="steps-grid">
            {[
              { step: "۱", title: "ثبت‌نام", desc: "در سایت ثبت‌نام کنید یا وارد حساب خود شوید." },
              { step: "۲", title: "انتخاب وکیل", desc: "از بین وکلای متخصص، وکیل مناسب حوزه خود را انتخاب کنید." },
              { step: "۳", title: "رزرو نوبت", desc: "تاریخ و ساعت دلخواه را انتخاب و نوبت را رزرو کنید." },
              { step: "۴", title: "مشاوره", desc: "در زمان مقرر با وکیل مشاوره آنلاین یا حضوری داشته باشید." },
            ].map((item) => (
              <div key={item.step} className="step-card">
                <div className="step-num">{item.step}</div>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* چرا ما */}
      <section className="features-wrap">
        <div className="container mx-auto px-4">
          <div className="section-head">
            <h2 className="section-title">چرا مشاوره حقوقی آنلاین؟</h2>
            <p className="section-desc">
              دسترسی آسان به وکلای مجرب بدون محدودیت زمان و مکان.
            </p>
          </div>
          <div className="features-grid">
            {[
              { icon: "⚖️", title: "وکلای معتبر", desc: "همه وکلا دارای پروانه وکالت و سابقه تأییدشده هستند." },
              { icon: "🕐", title: "رزرو آنلاین", desc: "هر زمان که بخواهید، نوبت خود را آنلاین رزرو کنید." },
              { icon: "🔒", title: "اطلاعات امن", desc: "اطلاعات و گفتگوهای شما محرمانه و امن نگهداری می‌شوند." },
              { icon: "💬", title: "پشتیبانی", desc: "تیم پشتیبانی برای پاسخ به سوالات شما در کنارتان است." },
            ].map((item) => (
              <div key={item.title} className="feature-card">
                <span className="icon">{item.icon}</span>
                <h3 className="title">{item.title}</h3>
                <p className="desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA پایانی */}
      <section className="cta-wrap">
        <div className="container mx-auto px-4">
          <h2 className="cta-title">همین الان شروع کنید</h2>
          <p className="cta-desc">
            با ثبت‌نام رایگان، به لیست وکلای متخصص دسترسی پیدا کنید و اولین مشاوره خود را رزرو کنید.
          </p>
          <div className="cta-btns">
            <Link href="/lawyers" className="cta-btn-primary">
              مشاهده وکلا
            </Link>
            <Link href="/register" className="cta-btn-secondary">
              ثبت‌نام
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
