import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/auth";
import { getSalaryData } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { formatCurrency, roleLabel, startOfDay, endOfDay } from "@/lib/utils";
import { DateFilter } from "@/components/date-filter";
import { CreateAdjustmentForm } from "./create-adjustment-form";
import { Wallet, CreditCard, AlertCircle } from "lucide-react";

interface SalaryPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function SalaryPage({ searchParams }: SalaryPageProps) {
  await requireRole("ADMIN");
  const params = await searchParams;

  const now = new Date();
  const from = params.from ? startOfDay(new Date(params.from)) : startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
  const to = params.to ? endOfDay(new Date(params.to)) : endOfDay(now);

  const [salary, users] = await Promise.all([
    getSalaryData(from, to),
    prisma.user.findMany({
      where: { role: { not: "ADMIN" } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Зарплата</h1>
            <p className="text-zinc-400 mt-1">Расчёт, авансы, штрафы и бонусы</p>
          </div>
          <DateFilter from={from} to={to} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Начислено"
            value={formatCurrency(salary.totals.totalEarned)}
            icon={<Wallet className="h-6 w-6" />}
          />
          <StatCard
            title="К выплате"
            value={formatCurrency(salary.totals.totalToPay)}
            subtitle="С учётом бонусов и штрафов"
            icon={<CreditCard className="h-6 w-6" />}
          />
          <StatCard
            title="Остаток"
            value={formatCurrency(salary.totals.totalRemaining)}
            subtitle={`Выплачено: ${formatCurrency(salary.totals.totalPaid)}`}
            icon={<AlertCircle className="h-6 w-6" />}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Аванс / Штраф / Бонус</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateAdjustmentForm users={users} />
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Зарплатная ведомость</CardTitle>
              </CardHeader>
              <CardContent>
                {salary.salaryRows.length === 0 ? (
                  <p className="text-zinc-500 text-sm text-center py-8">Нет сотрудников</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Сотрудник</th>
                          <th className="text-left py-3 px-2 text-zinc-400 font-medium">Тип</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">Начислено</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">Бонус</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">Штраф</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">К выплате</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">Аванс</th>
                          <th className="text-right py-3 px-2 text-zinc-400 font-medium">Остаток</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salary.salaryRows.map((row) => (
                          <tr key={row.userId} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-2 text-white font-medium">{row.name}</td>
                            <td className="py-3 px-2 text-zinc-400 text-xs">{roleLabel(row.role)}</td>
                            <td className="py-3 px-2 text-right text-zinc-300">
                              {formatCurrency(row.totalEarned)}
                            </td>
                            <td className="py-3 px-2 text-right text-emerald-400">
                              {row.bonuses > 0 ? `+${formatCurrency(row.bonuses)}` : "—"}
                            </td>
                            <td className="py-3 px-2 text-right text-red-400">
                              {row.fines > 0 ? `−${formatCurrency(row.fines)}` : "—"}
                            </td>
                            <td className="py-3 px-2 text-right text-white font-medium">
                              {formatCurrency(row.toPay)}
                            </td>
                            <td className="py-3 px-2 text-right text-zinc-400">
                              {formatCurrency(row.paid)}
                            </td>
                            <td className="py-3 px-2 text-right text-yellow-400 font-medium">
                              {formatCurrency(row.remaining)}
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
