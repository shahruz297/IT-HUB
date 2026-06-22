import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/auth";
import { getReportData } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { startOfDay, endOfDay } from "@/lib/utils";
import { DateFilter } from "@/components/date-filter";
import { Clock, Truck, Wallet } from "lucide-react";

interface ReportsPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  await requireRole("ADMIN");
  const params = await searchParams;

  const now = new Date();
  const from = params.from ? startOfDay(new Date(params.from)) : startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
  const to = params.to ? endOfDay(new Date(params.to)) : endOfDay(now);

  const report = await getReportData(from, to);

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Отчёты</h1>
            <p className="text-zinc-400 mt-1">Сводка по часам и рейсам</p>
          </div>
          <DateFilter from={from} to={to} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Всего часов"
            value={`${report.totalHours.toFixed(1)} ч`}
            subtitle="Почасовые водители"
            icon={<Clock className="h-6 w-6" />}
          />
          <StatCard
            title="Всего рейсов"
            value={report.totalTrips}
            subtitle="Рейсовые водители"
            icon={<Truck className="h-6 w-6" />}
          />
          <StatCard
            title="Общий заработок"
            value={formatCurrency(report.totalEarned)}
            icon={<Wallet className="h-6 w-6" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Почасовые смены ({report.timeEntries.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {report.timeEntries.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-8">Нет данных</p>
              ) : (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-[#0a0a0b]">
                      <tr className="border-b border-white/10">
                        <th className="text-left py-2 px-2 text-zinc-400">Дата</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Сотрудник</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Часы</th>
                        <th className="text-right py-2 px-2 text-zinc-400">Сумма</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.timeEntries.map((entry) => (
                        <tr key={entry.id} className="border-b border-white/5">
                          <td className="py-2 px-2 text-zinc-300">{formatDate(entry.date)}</td>
                          <td className="py-2 px-2 text-white">{entry.user.name}</td>
                          <td className="py-2 px-2 text-zinc-300">
                            {entry.workedHours} ч {entry.hadLunch && "(обед)"}
                          </td>
                          <td className="py-2 px-2 text-right text-yellow-400">
                            {formatCurrency(entry.earnedAmount || 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Рейсы ({report.tripEntries.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {report.tripEntries.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-8">Нет данных</p>
              ) : (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-[#0a0a0b]">
                      <tr className="border-b border-white/10">
                        <th className="text-left py-2 px-2 text-zinc-400">Дата</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Сотрудник</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Маршрут</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Материал</th>
                        <th className="text-left py-2 px-2 text-zinc-400">Рейсы</th>
                        <th className="text-right py-2 px-2 text-zinc-400">Сумма</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.tripEntries.map((entry) => (
                        <tr key={entry.id} className="border-b border-white/5">
                          <td className="py-2 px-2 text-zinc-300">{formatDate(entry.date)}</td>
                          <td className="py-2 px-2 text-white">{entry.user.name}</td>
                          <td className="py-2 px-2 text-zinc-300 text-xs">
                            {entry.routeTemplate?.fromPoint || "—"} → {entry.toPoint}
                          </td>
                          <td className="py-2 px-2 text-zinc-300">{entry.materialType.name}</td>
                          <td className="py-2 px-2 text-zinc-300">{entry.tripCount}</td>
                          <td className="py-2 px-2 text-right text-yellow-400">
                            {formatCurrency(entry.earnedAmount)}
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
    </AppLayout>
  );
}
