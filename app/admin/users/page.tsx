import { prisma } from "@/lib/prisma";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      phone: true,
      createdAt: true,
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">کاربران</h1>
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full min-w-[500px]">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-right py-3 px-4">ایمیل</th>
              <th className="text-right py-3 px-4">نام</th>
              <th className="text-right py-3 px-4">نقش</th>
              <th className="text-right py-3 px-4">تلفن</th>
              <th className="text-right py-3 px-4">تعداد نوبت</th>
              <th className="text-right py-3 px-4">تاریخ عضویت</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-gray-200">
                <td className="py-3 px-4 font-medium">{u.email}</td>
                <td className="py-3 px-4">{u.name || "—"}</td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      u.role === "ADMIN" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {u.role === "ADMIN" ? "مدیر" : "کاربر"}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm">{u.phone || "—"}</td>
                <td className="py-3 px-4">{u._count.appointments}</td>
                <td className="py-3 px-4 text-sm text-gray-600">
                  {new Date(u.createdAt).toLocaleDateString("fa-IR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
