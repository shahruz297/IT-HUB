"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clockInAction, clockOutAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhotoCapture } from "@/components/driver/photo-capture";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/utils";
import { MonthlySummaryBanner } from "@/components/driver/monthly-summary-banner";
import { Clock, Play, Square, Utensils } from "lucide-react";

interface TimeEntry {
  id: string;
  date: Date;
  clockIn: Date;
  clockOut: Date | null;
  hadLunch: boolean;
  workedHours: number | null;
  earnedAmount: number | null;
}

interface HourlyDriverPanelProps {
  userName: string;
  hourlyRate: number;
  vehicleInfo: string | null | undefined;
  todayEntry: TimeEntry | null;
  recentEntries: TimeEntry[];
  monthlySummary?: {
    totalEarned: number;
    remaining: number;
    monthLabel: string;
  } | null;
}

export function HourlyDriverPanel({
  userName,
  hourlyRate,
  vehicleInfo,
  todayEntry,
  recentEntries,
  monthlySummary,
}: HourlyDriverPanelProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [showClockInPhoto, setShowClockInPhoto] = useState(false);
  const [showClockOutForm, setShowClockOutForm] = useState(false);
  const [result, setResult] = useState<{ workedHours: number; earnedAmount: number } | null>(null);

  const isShiftOpen = todayEntry && !todayEntry.clockOut;
  const isShiftClosed = todayEntry && todayEntry.clockOut;

  async function handleClockIn(formData: FormData) {
    setError("");
    const res = await clockInAction(formData);
    if (res?.error) return res;
    setShowClockInPhoto(false);
    router.refresh();
    return res;
  }

  async function handleClockOut(formData: FormData) {
    setError("");
    const res = await clockOutAction(formData);
    if (res?.error) return res;
    if (res?.success) {
      setResult({ workedHours: res.workedHours!, earnedAmount: res.earnedAmount! });
      setShowClockOutForm(false);
      router.refresh();
    }
    return res;
  }

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Добро пожаловать, {userName}
        </h1>
        <p className="text-zinc-400 mt-1">
          {vehicleInfo ? `Техника: ${vehicleInfo}` : "Почасовая смена"} • Ставка: {formatCurrency(hourlyRate)}/ч
        </p>
      </div>

      {monthlySummary && (
        <MonthlySummaryBanner
          totalEarned={monthlySummary.totalEarned}
          remaining={monthlySummary.remaining}
          monthLabel={monthlySummary.monthLabel}
        />
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-400" />
            Сегодняшняя смена
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!todayEntry && !showClockInPhoto && (
            <div className="text-center py-8">
              <p className="text-zinc-400 mb-2">Смена ещё не открыта</p>
              <p className="text-xs text-zinc-500 mb-6">
                Для открытия смены нужно сделать фото на объекте
              </p>
              <Button size="lg" onClick={() => setShowClockInPhoto(true)}>
                <Play className="h-5 w-5" />
                Пришёл на работу
              </Button>
            </div>
          )}

          {!todayEntry && showClockInPhoto && (
            <PhotoCapture
              label="Фото при приходе"
              hint="Сфотографируйте себя или коллегу на рабочем объекте"
              onSubmit={handleClockIn}
              submitLabel="Подтвердить приход"
              onCancel={() => setShowClockInPhoto(false)}
            />
          )}

          {isShiftOpen && !showClockOutForm && (
            <div className="text-center py-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 mb-4">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm text-emerald-400">Смена открыта</span>
              </div>
              <p className="text-zinc-400 mb-2">
                Начало: {formatDateTime(todayEntry.clockIn)}
              </p>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => setShowClockOutForm(true)}
              >
                <Square className="h-5 w-5" />
                Ушёл с работы
              </Button>
            </div>
          )}

          {isShiftOpen && showClockOutForm && (
            <PhotoCapture
              label="Фото при уходе"
              hint="Сфотографируйте себя или коллегу перед закрытием смены"
              onSubmit={handleClockOut}
              submitLabel="Закрыть смену"
              onCancel={() => setShowClockOutForm(false)}
              extraFields={
                <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 cursor-pointer hover:border-blue-500/30 transition-all">
                  <input
                    type="checkbox"
                    name="hadLunch"
                    className="h-5 w-5 rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/50"
                  />
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-yellow-400" />
                    <span className="text-sm text-zinc-300">
                      Да, обедал (будет вычтен 1 час)
                    </span>
                  </div>
                </label>
              }
            />
          )}

          {isShiftClosed && (
            <div className="text-center py-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-zinc-500/10 border border-zinc-500/20 px-4 py-2 mb-4">
                <span className="text-sm text-zinc-400">Смена закрыта</span>
              </div>
              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                  <p className="text-xs text-zinc-500">Отработано</p>
                  <p className="text-xl font-bold text-white mt-1">
                    {todayEntry.workedHours} ч
                  </p>
                </div>
                <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 p-4">
                  <p className="text-xs text-zinc-500">Заработано</p>
                  <p className="text-xl font-bold text-yellow-400 mt-1">
                    {formatCurrency(todayEntry.earnedAmount || 0)}
                  </p>
                </div>
              </div>
              {todayEntry.hadLunch && (
                <p className="text-xs text-zinc-500 mt-3">С учётом обеда (−1 час)</p>
              )}
            </div>
          )}

          {result && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 text-center mt-4">
              <p className="text-emerald-300 text-sm">
                Смена закрыта! Отработано {result.workedHours} ч, заработано {formatCurrency(result.earnedAmount)}
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300 mt-4">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {recentEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Последние смены</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <p className="text-sm text-white">{formatDate(entry.date)}</p>
                    <p className="text-xs text-zinc-500">
                      {entry.workedHours} ч {entry.hadLunch && "• с обедом"}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-yellow-400">
                    {formatCurrency(entry.earnedAmount || 0)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
