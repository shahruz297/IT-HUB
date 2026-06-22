import { Suspense } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { requireSession } from "@/lib/auth";
import { getDriverDailyHistory, getDriverMonthlyHistory } from "@/lib/data";
import { HistoryTabs } from "./history-tabs";

interface HistoryPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function DriverHistoryPage({ searchParams }: HistoryPageProps) {
  const session = await requireSession();
  if (session.role === "ADMIN") {
    return null;
  }

  const params = await searchParams;
  const role = session.role as "HOURLY" | "TRIP";
  const defaultTab = params.tab === "monthly" ? "monthly" : "daily";

  const [dailyRecords, monthlyRecords] = await Promise.all([
    getDriverDailyHistory(session.id, role),
    getDriverMonthlyHistory(session.id, role),
  ]);

  const serializedDaily = dailyRecords.map((r) => ({
    date: r.date.toISOString(),
    hours: r.hours,
    trips: r.trips,
    earned: r.earned,
    hadLunch: r.hadLunch,
    details: r.details,
  }));

  const serializedMonthly = monthlyRecords.map((r) => ({
    month: r.month.toISOString(),
    monthLabel: r.monthLabel,
    hours: r.hours,
    trips: r.trips,
    earned: r.earned,
    bonuses: r.bonuses,
    fines: r.fines,
    advances: r.advances,
    toPay: r.toPay,
    remaining: r.remaining,
  }));

  return (
    <AppLayout>
      <div className="animate-fade-in max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">История</h1>
          <p className="text-zinc-400 mt-1">Ваши рабочие дни и месяцы</p>
        </div>

        <Suspense fallback={<div className="text-zinc-500">Загрузка...</div>}>
          <HistoryTabs
            role={role}
            dailyRecords={serializedDaily}
            monthlyRecords={serializedMonthly}
            defaultTab={defaultTab}
          />
        </Suspense>
      </div>
    </AppLayout>
  );
}
