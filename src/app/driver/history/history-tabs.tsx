"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, CalendarDays } from "lucide-react";

interface DailyRecord {
  date: string;
  hours: number | null;
  trips: number | null;
  earned: number;
  hadLunch?: boolean;
  details?: string;
}

interface MonthlyRecord {
  month: string;
  monthLabel: string;
  hours: number | null;
  trips: number | null;
  earned: number;
  bonuses: number;
  fines: number;
  advances: number;
  toPay: number;
  remaining: number;
}

interface HistoryTabsProps {
  role: "HOURLY" | "TRIP";
  dailyRecords: DailyRecord[];
  monthlyRecords: MonthlyRecord[];
  defaultTab: "daily" | "monthly";
}

export function HistoryTabs({
  role,
  dailyRecords,
  monthlyRecords,
  defaultTab,
}: HistoryTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = (searchParams.get("tab") as "daily" | "monthly") || defaultTab;

  function setTab(newTab: "daily" | "monthly") {
    router.push(`/driver/history?tab=${newTab}`);
  }

  return (
    <div>
      <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
        <button
          onClick={() => setTab("daily")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            tab === "daily"
              ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <CalendarDays className="h-4 w-4" />
          По дням
        </button>
        <button
          onClick={() => setTab("monthly")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            tab === "monthly"
              ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <Calendar className="h-4 w-4" />
          По месяцам
        </button>
      </div>

      {tab === "daily" ? (
        <Card>
          <CardHeader>
            <CardTitle>История по дням</CardTitle>
          </CardHeader>
          <CardContent>
            {dailyRecords.length === 0 ? (
              <p className="text-zinc-500 text-sm text-center py-8">Нет записей</p>
            ) : (
              <div className="space-y-2">
                {dailyRecords.map((record) => (
                  <div
                    key={record.date}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">
                        {formatDate(record.date)}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {role === "HOURLY" ? (
                          <>
                            {record.hours} ч
                            {record.hadLunch && " • с обедом"}
                          </>
                        ) : (
                          <>
                            {record.trips} рейс(ов)
                            {record.details && ` • ${record.details}`}
                          </>
                        )}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-yellow-400">
                      {formatCurrency(record.earned)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>История по месяцам</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyRecords.length === 0 ? (
              <p className="text-zinc-500 text-sm text-center py-8">Нет записей</p>
            ) : (
              <div className="space-y-3">
                {monthlyRecords.map((record) => (
                  <div
                    key={record.month}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-white capitalize">
                        {record.monthLabel}
                      </h3>
                      <p className="text-lg font-bold text-yellow-400">
                        {formatCurrency(record.earned)}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      {role === "HOURLY" ? (
                        <div>
                          <p className="text-zinc-500">Часов</p>
                          <p className="text-white font-medium mt-0.5">
                            {(record.hours || 0).toFixed(1)} ч
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-zinc-500">Рейсов</p>
                          <p className="text-white font-medium mt-0.5">{record.trips}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-zinc-500">К выплате</p>
                        <p className="text-white font-medium mt-0.5">
                          {formatCurrency(record.toPay)}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Аванс</p>
                        <p className="text-zinc-300 font-medium mt-0.5">
                          {formatCurrency(record.advances)}
                        </p>
                      </div>
                      <div>
                        <p className="text-zinc-500">Остаток</p>
                        <p className="text-blue-400 font-medium mt-0.5">
                          {formatCurrency(record.remaining)}
                        </p>
                      </div>
                    </div>
                    {(record.bonuses > 0 || record.fines > 0) && (
                      <div className="flex gap-4 mt-2 text-xs">
                        {record.bonuses > 0 && (
                          <span className="text-emerald-400">
                            Бонус: +{formatCurrency(record.bonuses)}
                          </span>
                        )}
                        {record.fines > 0 && (
                          <span className="text-red-400">
                            Штраф: −{formatCurrency(record.fines)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
