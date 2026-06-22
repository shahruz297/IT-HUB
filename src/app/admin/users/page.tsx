import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleLabel, formatCurrency } from "@/lib/utils";
import { CreateUserForm } from "./create-user-form";
import { DeleteUserButton } from "./delete-user-button";

export default async function UsersPage() {
  await requireRole("ADMIN");
  const users = await prisma.user.findMany({
    where: { role: { not: "ADMIN" } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Сотрудники</h1>
          <p className="text-zinc-400 mt-1">Управление водителями и рабочими</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Добавить сотрудника</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateUserForm />
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Список сотрудников ({users.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {users.length === 0 ? (
                  <p className="text-zinc-500 text-sm text-center py-8">
                    Сотрудники не добавлены
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Имя</th>
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Логин</th>
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Тип</th>
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Ставка</th>
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Техника</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-2 text-white font-medium">{user.name}</td>
                            <td className="py-3 px-2 text-zinc-400">{user.login}</td>
                            <td className="py-3 px-2">
                              <span className="inline-flex items-center rounded-lg bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">
                                {roleLabel(user.role)}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-zinc-300">
                              {user.hourlyRate ? `${formatCurrency(user.hourlyRate)}/ч` : "—"}
                            </td>
                            <td className="py-3 px-2 text-zinc-400">{user.vehicleInfo || "—"}</td>
                            <td className="py-3 px-2 text-right">
                              <DeleteUserButton userId={user.id} userName={user.name} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
