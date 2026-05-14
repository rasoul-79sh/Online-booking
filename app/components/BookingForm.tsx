"use client";

/**
 * فرم رزرو نوبت — تقویم و برچسب‌ها به شمسی.
 * تاریخ با react-multi-date-picker و تقویم جلالی انتخاب می‌شود،
 * هنگام ارسال به میلادی تبدیل و به API فرستاده می‌شود.
 */
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import jalali from "react-date-object/calendars/jalali";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";

interface BookingFormProps {
  lawyerId: string;
  hourlyRate: number;
}

/** تبدیل DateObject شمسی به Date میلادی برای API */
function jalaliToDate(value: DateObject | null): Date | null {
  if (!value) return null;
  const g = value.convert(gregorian);
  return new Date(g.year, g.month.number - 1, g.day);
}

/** امروز به صورت DateObject شمسی (برای min در تقویم) */
function todayJalali(): DateObject {
  return new DateObject({ date: new Date(), calendar: gregorian }).convert(jalali);
}

/** اعداد ۰–۲۳ به فارسی برای نمایش */
function faNum(n: number): string {
  return n.toLocaleString("fa-IR");
}

const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // ۸ تا ۲۲
const MINUTES = [0, 15, 30, 45];

function TimePicker({
  value,
  onChangeHour,
  onChangeMinute,
}: {
  value: { hour: number | ""; minute: number };
  onChangeHour: (h: number | "") => void;
  onChangeMinute: (m: number) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium mb-2">ساعت (۲۴ ساعته)</label>
      <div className="flex gap-3 items-center flex-wrap">
        <div className="flex-1 min-w-[120px]">
          <span className="block text-xs text-gray-500 mb-1">ساعت</span>
          <select
            value={value.hour === "" ? "" : value.hour}
            onChange={(e) => onChangeHour(e.target.value === "" ? "" : Number(e.target.value))}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-lg font-medium"
            style={{ fontFamily: "inherit" }}
          >
            <option value="">انتخاب ساعت</option>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {faNum(h)}:۰۰
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-[120px]">
          <span className="block text-xs text-gray-500 mb-1">دقیقه</span>
          <select
            value={value.minute}
            onChange={(e) => onChangeMinute(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-lg font-medium"
            style={{ fontFamily: "inherit" }}
          >
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {faNum(m)} دقیقه
              </option>
            ))}
          </select>
        </div>
        {value.hour !== "" && (
          <div className="self-end pb-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-medium border border-blue-100">
            ساعت انتخاب‌شده: {faNum(value.hour)}:{value.minute === 0 ? "۰۰" : value.minute === 15 ? "۱۵" : value.minute === 30 ? "۳۰" : "۴۵"}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingForm({ lawyerId, hourlyRate }: BookingFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const [dateValue, setDateValue] = useState<DateObject | null>(null);
  const [hour, setHour] = useState<number | "">("");
  const [minute, setMinute] = useState<number>(0);
  const [duration, setDuration] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const date = jalaliToDate(dateValue);
    if (!date || hour === "") {
      toast.error("تاریخ و ساعت را انتخاب کنید.");
      return;
    }
    setLoading(true);

    const dateTime = new Date(date);
    dateTime.setHours(hour, minute, 0, 0);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lawyerId,
          dateTime: dateTime.toISOString(),
          duration,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        toast.error("برای رزرو باید وارد شوید");
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "خطا در رزرو");
      }

      toast.success("نوبت شما با موفقیت رزرو شد!");
      router.refresh();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "خطا در رزرو");
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = hourlyRate * duration;
  const minDate = todayJalali();

  if (status === "loading") {
    return (
      <div className="text-center text-gray-500 py-6">در حال بارگذاری...</div>
    );
  }

  if (status === "unauthenticated") {
    const loginUrl = `/login?callbackUrl=${encodeURIComponent(pathname || "/")}`;
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-center">
        <p className="text-gray-700 mb-4">برای رزرو نوبت باید وارد حساب خود شوید.</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link
            href={loginUrl}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-center"
          >
            ورود
          </Link>
          <Link
            href="/register"
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-center"
          >
            ثبت‌نام
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">تاریخ (شمسی)</label>
        <DatePicker
          value={dateValue}
          onChange={setDateValue}
          calendar={jalali}
          locale={persian_fa}
          minDate={minDate}
          placeholder="روز و ماه و سال را انتخاب کنید"
          format="YYYY/MM/DD"
          calendarPosition="bottom-right"
          containerClassName="w-full"
          inputClass="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <TimePicker value={{ hour, minute }} onChangeHour={setHour} onChangeMinute={setMinute} />

      <div>
        <label className="block text-sm font-medium mb-1">مدت مشاوره (ساعت)</label>
        <select
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
        >
          <option value={1}>۱ ساعت</option>
          <option value={2}>۲ ساعت</option>
          <option value={3}>۳ ساعت</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">یادداشت (اختیاری)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="موضوع مشاوره یا توضیح کوتاه..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between mb-2">
          <span>قیمت هر ساعت:</span>
          <span>{hourlyRate.toLocaleString("fa-IR")} تومان</span>
        </div>
        <div className="flex justify-between font-bold text-lg">
          <span>قابل پرداخت:</span>
          <span>{totalPrice.toLocaleString("fa-IR")} تومان</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "در حال رزرو..." : "رزرو نوبت"}
      </button>
    </form>
  );
}
