"use client";

import { useState } from "react";
import { createTripAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { MonthlySummaryBanner } from "@/components/driver/monthly-summary-banner";
import { Truck, Loader2, ArrowRight } from "lucide-react";

interface Material {
  id: string;
  name: string;
  pricePerTrip: number;
}

interface Route {
  id: string;
  name: string;
  fromPoint: string;
  materialTypeId: string;
  materialType: { name: string };
}

interface Destination {
  id: string;
  name: string;
}

interface TripEntry {
  id: string;
  date: Date;
  tripCount: number;
  toPoint: string;
  earnedAmount: number;
  materialType: { name: string };
  routeTemplate: { name: string; fromPoint: string } | null;
}

interface TripDriverPanelProps {
  userName: string;
  materials: Material[];
  routes: Route[];
  destinations: Destination[];
  todayEntries: TripEntry[];
  recentEntries: TripEntry[];
  monthlySummary?: {
    totalEarned: number;
    remaining: number;
    monthLabel: string;
  } | null;
}

export function TripDriverPanel({
  userName,
  materials,
  routes,
  destinations,
  todayEntries,
  recentEntries,
  monthlySummary,
}: TripDriverPanelProps) {
  const [selectedRoute, setSelectedRoute] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [destinationMode, setDestinationMode] = useState<"list" | "manual">("list");
  const [selectedDestination, setSelectedDestination] = useState("");
  const [manualToPoint, setManualToPoint] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const todayTotal = todayEntries.reduce((sum, e) => sum + e.earnedAmount, 0);
  const todayTrips = todayEntries.reduce((sum, e) => sum + e.tripCount, 0);

  function handleRouteChange(routeId: string) {
    setSelectedRoute(routeId);
    const route = routes.find((r) => r.id === routeId);
    if (route) setSelectedMaterial(route.materialTypeId);
  }

  const selectedMaterialData = materials.find((m) => m.id === selectedMaterial);
  const selectedRouteData = routes.find((r) => r.id === selectedRoute);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    setSuccess("");

    if (destinationMode === "manual") {
      formData.set("destinationPointId", "");
      formData.set("toPoint", manualToPoint);
    } else if (selectedDestination) {
      formData.set("destinationPointId", selectedDestination);
      formData.delete("toPoint");
    } else {
      setError("Выберите или введите точку Б (доставку)");
      setLoading(false);
      return;
    }

    const result = await createTripAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(`Сохранено! Заработано: ${formatCurrency(result.earnedAmount!)}`);
      (document.getElementById("trip-form") as HTMLFormElement)?.reset();
      setSelectedRoute("");
      setSelectedMaterial("");
      setSelectedDestination("");
      setManualToPoint("");
      setDestinationMode("list");
    }
    setLoading(false);
  }

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Добро пожаловать, {userName}
        </h1>
        <p className="text-zinc-400 mt-1">Внесите данные о рейсах за сегодня</p>
      </div>

      {monthlySummary && (
        <MonthlySummaryBanner
          totalEarned={monthlySummary.totalEarned}
          remaining={monthlySummary.remaining}
          monthLabel={monthlySummary.monthLabel}
        />
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
          <p className="text-xs text-zinc-500">Рейсов сегодня</p>
          <p className="text-2xl font-bold text-white mt-1">{todayTrips}</p>
        </div>
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-center">
          <p className="text-xs text-zinc-500">Заработано сегодня</p>
          <p className="text-2xl font-bold text-yellow-400 mt-1">{formatCurrency(todayTotal)}</p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-blue-400" />
            Внести рейсы
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form id="trip-form" action={handleSubmit} className="space-y-4">
            <Select
              name="routeTemplateId"
              label="Точка А (загрузка)"
              value={selectedRoute}
              onChange={(e) => handleRouteChange(e.target.value)}
              required
            >
              <option value="">Выберите точку загрузки</option>
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.name} — {route.fromPoint}
                </option>
              ))}
            </Select>

            {selectedRouteData && (
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-3 text-sm text-blue-300">
                Загрузка: {selectedRouteData.fromPoint}
              </div>
            )}

            <input type="hidden" name="materialTypeId" value={selectedMaterial} />

            <div className="space-y-3">
              <label className="block text-sm font-medium text-zinc-300">
                Точка Б (доставка)
              </label>
              <div className="flex gap-2 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
                <button
                  type="button"
                  onClick={() => setDestinationMode("list")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    destinationMode === "list"
                      ? "bg-blue-500/20 text-blue-400"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Из списка
                </button>
                <button
                  type="button"
                  onClick={() => setDestinationMode("manual")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    destinationMode === "manual"
                      ? "bg-yellow-500/20 text-yellow-400"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Ввести вручную
                </button>
              </div>

              {destinationMode === "list" ? (
                <Select
                  name="destinationPointId"
                  value={selectedDestination}
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  required
                >
                  <option value="">Выберите точку доставки</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  name="toPoint"
                  value={manualToPoint}
                  onChange={(e) => setManualToPoint(e.target.value)}
                  placeholder="Адрес или название объекта"
                  required
                />
              )}
            </div>

            <Select
              label="Материал"
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              disabled
            >
              <option value="">Определяется точкой А</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {formatCurrency(m.pricePerTrip)}/рейс
                </option>
              ))}
            </Select>

            <Input
              name="tripCount"
              type="number"
              label="Количество рейсов"
              placeholder="5"
              min="1"
              required
            />

            {selectedMaterialData && (
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-3 text-sm text-blue-300">
                Тариф: {formatCurrency(selectedMaterialData.pricePerTrip)} за рейс
                <span className="text-zinc-500 ml-1">(не зависит от точки Б)</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
                {success}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Сохранить"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {todayEntries.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Рейсы за сегодня</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todayEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3"
                >
                  <div>
                    <p className="text-sm text-white font-medium">
                      {entry.materialType.name} — {entry.tripCount} рейс(ов)
                    </p>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                      {entry.routeTemplate?.fromPoint || "—"}
                      <ArrowRight className="h-3 w-3" />
                      {entry.toPoint}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-yellow-400">
                    {formatCurrency(entry.earnedAmount)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {recentEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>История рейсов</CardTitle>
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
                      {entry.materialType.name} • {entry.tripCount} рейс(ов)
                    </p>
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                      {entry.routeTemplate?.fromPoint}
                      <ArrowRight className="h-3 w-3" />
                      {entry.toPoint}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-yellow-400">
                    {formatCurrency(entry.earnedAmount)}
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
