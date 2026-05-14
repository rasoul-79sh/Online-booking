import { LoginForm } from "./LoginForm";

export const metadata = { title: "ورود | مشاوره حقوقی", description: "ورود به سامانه" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">ورود به سامانه</h1>
        <LoginForm />
        <p className="text-center text-sm text-gray-500 mt-4">
          حساب کاربری ندارید؟ <a href="/register" className="text-blue-600 hover:underline">ثبت‌نام</a>
        </p>
      </div>
    </div>
  );
}
