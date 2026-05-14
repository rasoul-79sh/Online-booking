import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "ثبت‌نام | مشاوره حقوقی", description: "ثبت‌نام در سامانه" };

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">ثبت‌نام</h1>
        <RegisterForm />
        <p className="text-center text-sm text-gray-500 mt-4">
          قبلاً ثبت‌نام کرده‌اید؟ <a href="/login" className="text-blue-600 hover:underline">ورود</a>
        </p>
      </div>
    </div>
  );
}
