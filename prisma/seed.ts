import path from "node:path";
import { PrismaClient } from "./generated/prisma/client/index.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const connectionString =
  process.env.DATABASE_URL || `file:${path.join(process.cwd(), "dev.db")}`;
const adapter = new PrismaBetterSqlite3({ url: connectionString });
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  { title: "خانواده", slug: "family" },
  { title: "کیفری", slug: "criminal" },
  { title: "ملکی", slug: "property" },
  { title: "شرکتی", slug: "corporate" },
  { title: "کارگری", slug: "labor" },
  { title: "مالیاتی", slug: "tax" },
  { title: "بیمه", slug: "insurance" },
  { title: "قراردادها", slug: "contracts" },
  { title: "مهاجرت", slug: "immigration" },
  { title: "ثبت شرکت‌ها", slug: "company-registration" },
];

const LAWYERS: { name: string; bio: string; hourlyRate: number; experience: number; categorySlugs: string[] }[] = [
  { name: "دکتر علی محمدی", bio: "وکیل پایه یک دادگستری با ۱۵ سال سابقه در دعاوی خانواده و طلاق.", hourlyRate: 500000, experience: 15, categorySlugs: ["family", "property"] },
  { name: "مریم احمدی", bio: "متخصص دعاوی کیفری و پرونده‌های پیچیده کلاهبرداری.", hourlyRate: 700000, experience: 12, categorySlugs: ["criminal"] },
  { name: "سعید کریمی", bio: "وکیل شرکت‌ها و قراردادهای تجاری بین‌المللی.", hourlyRate: 1200000, experience: 20, categorySlugs: ["corporate", "contracts"] },
  { name: "زهرا رضایی", bio: "تخصص در حقوق کار و دعاوی کارگری و بیمه.", hourlyRate: 450000, experience: 10, categorySlugs: ["labor", "insurance"] },
  { name: "مهدی موسوی", bio: "مشاور مالیاتی و دعاوی مربوط به مالیات و دارایی.", hourlyRate: 900000, experience: 14, categorySlugs: ["tax", "corporate"] },
  { name: "نرگس حسینی", bio: "وکیل ملکی و قراردادهای خرید و فروش و اجاره.", hourlyRate: 550000, experience: 11, categorySlugs: ["property", "contracts"] },
  { name: "رضا نوری", bio: "دادرسی دعاوی کیفری و حقوقی در مراجع قضایی.", hourlyRate: 650000, experience: 13, categorySlugs: ["criminal"] },
  { name: "الهام صادقی", bio: "مشاوره حقوق خانواده، حضانت و نفقه.", hourlyRate: 480000, experience: 9, categorySlugs: ["family"] },
  { name: "امیر حسنی", bio: "ثبت شرکت، تغییرات و انحلال شرکت‌ها.", hourlyRate: 800000, experience: 16, categorySlugs: ["company-registration", "corporate"] },
  { name: "فاطمه مرادی", bio: "وکیل مهاجرت و اقامت و تابعیت.", hourlyRate: 1500000, experience: 18, categorySlugs: ["immigration", "contracts"] },
  { name: "محمد جعفری", bio: "دعاوی بیمه شخص ثالث و بیمه عمر.", hourlyRate: 520000, experience: 8, categorySlugs: ["insurance"] },
  { name: "سارا کاظمی", bio: "قراردادهای تجاری، مشارکت و سرمایه‌گذاری.", hourlyRate: 950000, experience: 17, categorySlugs: ["contracts", "corporate"] },
  { name: "حسین اکبری", bio: "حقوق ملکی و ثبتی و دعاوی تصرف.", hourlyRate: 600000, experience: 12, categorySlugs: ["property"] },
  { name: "مرضیه قریشی", bio: "خانواده، طلاق توافقی و مهریه.", hourlyRate: 470000, experience: 7, categorySlugs: ["family"] },
  { name: "پویا شریعتی", bio: "دعاوی مالیاتی و اختلاف با سازمان امور مالیاتی.", hourlyRate: 850000, experience: 15, categorySlugs: ["tax"] },
  { name: "نیلوفر باقری", bio: "کارگری، اخراج و مطالبات کارگران.", hourlyRate: 420000, experience: 9, categorySlugs: ["labor"] },
  { name: "علیرضا توکلی", bio: "کیفری، وکالت در پرونده‌های سرقت و تخلفات.", hourlyRate: 680000, experience: 11, categorySlugs: ["criminal"] },
  { name: "مینا فرهادی", bio: "ثبت برند، شرکت و تغییرات اساسنامه.", hourlyRate: 750000, experience: 13, categorySlugs: ["company-registration"] },
  { name: "کامران یوسفی", bio: "مهاجرت تحصیلی و کاری و ویزا.", hourlyRate: 1400000, experience: 19, categorySlugs: ["immigration"] },
  { name: "نازنین محمودی", bio: "بیمه، خسارت و قراردادهای بیمه‌ای.", hourlyRate: 500000, experience: 10, categorySlugs: ["insurance", "contracts"] },
];

async function main() {
  await prisma.review.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.lawyer.deleteMany();
  await prisma.category.deleteMany();

  const testUser = await prisma.user.upsert({
    where: { email: "test@example.com" },
    create: {
      email: "test@example.com",
      password: "test-password-hash",
      name: "کاربر تست",
      role: "USER",
    },
    update: {},
  });

  const categories = await Promise.all(
    CATEGORIES.map((c) => prisma.category.create({ data: c }))
  );
  const slugToId = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  for (const l of LAWYERS) {
    const lawyer = await prisma.lawyer.create({
      data: {
        name: l.name,
        bio: l.bio,
        hourlyRate: l.hourlyRate,
        experience: l.experience,
        categories: {
          connect: l.categorySlugs.map((slug) => ({ id: slugToId[slug] })).filter((x) => x.id),
        },
      },
    });
    if (Math.random() > 0.5) {
      await prisma.review.create({
        data: {
          rating: 3 + Math.floor(Math.random() * 3),
          comment: "مشاوره خوبی بود.",
          lawyerId: lawyer.id,
          userId: testUser.id,
        },
      });
    }
  }

  console.log("Seed انجام شد: ۱۰ دسته‌بندی،", LAWYERS.length, "وکیل.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
