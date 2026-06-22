import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getAnalyticsData } from "@/lib/data";
import { formatCurrency, startOfDay, endOfDay } from "@/lib/utils";
import { DateFilter } from "@/components/date-filter";
import { Trophy, Clock, Truck, Package } from "lucide-react";

interface AnalyticsPageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
  await requireRole("ADMIN");
  const params = await searchParams;

  const now = new Date();
  const from = params.from ? startOfDay(new Date(params.from)) : startOfDay(new Date(now.getFullYear(), now.getMonth(), 1));
  const to = params.to ? endOfDay(new Date(params.to)) : endOfDay(now);

  const analytics = await getAnalyticsData(from, to);

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Аналитика</h1>
            <p className="text-zinc-400 mt-1">Рейтинги сотрудников и материалов</p>
          </div>
          <DateFilter from={from} to={to} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-400" />
                Топ по часам
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.topHours.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-8">Нет данных</p>
              ) : (
                <div className="space-y-3">
                  {analytics.topHours.map((item, i) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                    >
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                        i === 0 ? "bg-blue-500/20 text-blue-400" : "bg-white/5 text-zinc-400"
                      }`}>
                        {i === 0 ? <Trophy className="h-4 w-4" /> : i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{item.name}</p>
                      </div>
                      <p className="text-sm font-bold text-blue-400">{item.hours.toFixed(1)} ч</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-400" />
                Топ по рейсам
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.topTrips.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-8">Нет данных</p>
              ) : (
                <div className="space-y-3">
                  {analytics.topTrips.map((item, i) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                    >
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                        i === 0 ? "bg-blue-500/20 text-blue-400" : "bg-white/5 text-zinc-400"
                      }`}>
                        {i === 0 ? <Trophy className="h-4 w-4" /> : i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{item.name}</p>
                        <p className="text-xs text-zinc-500">{formatCurrency(item.earned)}</p>
                      </div>
                      <p className="text-sm font-bold text-yellow-400">{item.trips} рейс.</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-400" />
              Транспортировка материалов
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.topMaterials.length === 0 ? (
              <p className="text-zinc-500 text-sm text-center py-8">Нет данных</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {analytics.topMaterials.map((item, i) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-white">{item.name}</h3>
                      {i === 0 && (
                        <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded-lg">
                          Лидер
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-400">{item.trips} рейсов</span>
                      <span className="text-yellow-400 font-medium">{formatCurrency(item.earned)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
