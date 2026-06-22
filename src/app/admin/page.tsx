import { AppLayout } from "@/components/layout/app-layout";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats } from "@/lib/data";
import { requireRole } from "@/lib/auth";
import { Users, Clock, Truck, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default async function AdminDashboard() {
  await requireRole("ADMIN");
  const stats = await getDashboardStats();

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Панель управления
          </h1>
          <p className="text-zinc-400 mt-1">
            Обзор деятельности на сегодня
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Всего сотрудников"
            value={stats.totalUsers}
            subtitle={`${stats.hourlyDrivers} почасовых, ${stats.tripDrivers} рейсовых`}
            icon={<Users className="h-6 w-6" />}
          />
          <StatCard
            title="Смен сегодня"
            value={stats.todayTimeEntries}
            subtitle="Почасовые водители"
            icon={<Clock className="h-6 w-6" />}
          />
          <StatCard
            title="Рейсов сегодня"
            value={stats.todayTripEntries}
            subtitle="Рейсовые водители"
            icon={<Truck className="h-6 w-6" />}
          />
          <StatCard
            title="Заработано сегодня"
            value={formatCurrency(stats.totalEarnedToday)}
            icon={<Wallet className="h-6 w-6" />}
            trend="up"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Быстрые действия</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { href: "/admin/users", label: "Добавить сотрудника", desc: "Создать логин и пароль" },
                  { href: "/admin/materials", label: "Материалы", desc: "Настроить тарифы" },
                  { href: "/admin/routes", label: "Точки загрузки (А)", desc: "Откуда забирают" },
                  { href: "/admin/destinations", label: "Точки доставки (Б)", desc: "Куда везут" },
                  { href: "/salary", label: "Зарплата", desc: "Авансы и штрафы" },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:bg-blue-500/5 hover:border-blue-500/20 transition-all group"
                  >
                    <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                      {item.label}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{item.desc}</p>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>О системе</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm text-zinc-400">
                <p>
                  <span className="text-blue-400 font-medium">Почасовые водители</span> — 
                  открывают смену утром, закрывают вечером. При закрытии указывают обед (минус 1 час).
                </p>
                <p>
                  <span className="text-yellow-400 font-medium">Рейсовые водители</span> — 
                  вечером вносят рейсы: точка А из списка, точка Б — выбрать или ввести вручную.
                </p>
                <p>
                  Зарплата рассчитывается автоматически с учётом авансов, штрафов и бонусов.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
