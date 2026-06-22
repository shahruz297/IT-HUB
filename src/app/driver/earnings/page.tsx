import Link from "next/link";
import { Suspense } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { MonthPicker } from "@/components/month-picker";
import { requireSession } from "@/lib/auth";
import { getDriverEarningsSummary } from "@/lib/data";
import {
  formatCurrency,
  formatMonth,
  startOfMonth,
  endOfMonth,
} from "@/lib/utils";
import { Wallet, CreditCard, Clock, Truck, ArrowRight } from "lucide-react";

interface EarningsPageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function DriverEarningsPage({ searchParams }: EarningsPageProps) {
  const session = await requireSession();
  if (session.role === "ADMIN") {
    return null;
  }

  const params = await searchParams;
  const role = session.role as "HOURLY" | "TRIP";

  const baseDate = params.month ? new Date(`${params.month}-01`) : new Date();
  const from = startOfMonth(baseDate);
  const to = endOfMonth(baseDate);

  const summary = await getDriverEarningsSummary(session.id, role, from, to);
  const monthValue = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, "0")}`;

  return (
    <AppLayout>
      <div className="animate-fade-in max-w-4xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Мой заработок</h1>
            <p className="text-zinc-400 mt-1 capitalize">{formatMonth(from)}</p>
          </div>
          <Suspense fallback={null}>
            <MonthPicker defaultValue={monthValue} basePath="/driver/earnings" />
          </Suspense>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            title="Начислено за месяц"
            value={formatCurrency(summary.totalEarned)}
            icon={<Wallet className="h-6 w-6" />}
          />
          <StatCard
            title="К выплате"
            value={formatCurrency(summary.toPay)}
            subtitle="С учётом бонусов и штрафов"
            icon={<CreditCard className="h-6 w-6" />}
          />
          <StatCard
            title="Остаток"
            value={formatCurrency(summary.remaining)}
            subtitle={`Выплачено: ${formatCurrency(summary.advances)}`}
            icon={<Wallet className="h-6 w-6" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Детализация</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {role === "HOURLY" ? (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-400" />
                    Отработано часов
                  </span>
                  <span className="text-white font-medium">{summary.totalHours.toFixed(1)} ч</span>
                </div>
              ) : (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <Truck className="h-4 w-4 text-blue-400" />
                    Всего рейсов
                  </span>
                  <span className="text-white font-medium">{summary.totalTrips}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Заработано</span>
                <span className="text-yellow-400 font-medium">{formatCurrency(summary.totalEarned)}</span>
              </div>
              {summary.bonuses > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Бонусы</span>
                  <span className="text-emerald-400">+{formatCurrency(summary.bonuses)}</span>
                </div>
              )}
              {summary.fines > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Штрафы</span>
                  <span className="text-red-400">−{formatCurrency(summary.fines)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm border-t border-white/10 pt-3">
                <span className="text-zinc-400">Авансы (выплачено)</span>
                <span className="text-zinc-300">{formatCurrency(summary.advances)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white font-medium">Остаток к выплате</span>
                <span className="text-yellow-400 font-bold">{formatCurrency(summary.remaining)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Быстрые ссылки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/driver/history?tab=daily"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-blue-500/20 transition-all group"
              >
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                    История по дням
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">Сколько часов и денег за каждый день</p>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-500 group-hover:text-blue-400" />
              </Link>
              <Link
                href="/driver/history?tab=monthly"
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-blue-500/20 transition-all group"
              >
                <div>
                  <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                    История по месяцам
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">Сколько заработано за каждый месяц</p>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-500 group-hover:text-blue-400" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
