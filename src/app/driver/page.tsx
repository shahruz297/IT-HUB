import { AppLayout } from "@/components/layout/app-layout";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDriverEarningsSummary } from "@/lib/data";
import { startOfDay, startOfMonth, endOfMonth, formatMonth } from "@/lib/utils";
import { HourlyDriverPanel } from "./hourly-panel";
import { TripDriverPanel } from "./trip-panel";

export default async function DriverPage() {
  const session = await requireSession();
  const today = startOfDay();
  const monthFrom = startOfMonth();
  const monthTo = endOfMonth();

  const monthlySummary =
    session.role !== "ADMIN"
      ? await getDriverEarningsSummary(
          session.id,
          session.role as "HOURLY" | "TRIP",
          monthFrom,
          monthTo
        )
      : null;

  const summaryProps = monthlySummary
    ? {
        totalEarned: monthlySummary.totalEarned,
        remaining: monthlySummary.remaining,
        monthLabel: formatMonth(monthFrom),
      }
    : null;

  if (session.role === "HOURLY") {
    const [user, todayEntry, recentEntries] = await Promise.all([
      prisma.user.findUnique({ where: { id: session.id } }),
      prisma.timeEntry.findUnique({
        where: { userId_date: { userId: session.id, date: today } },
      }),
      prisma.timeEntry.findMany({
        where: { userId: session.id, clockOut: { not: null } },
        orderBy: { date: "desc" },
        take: 7,
      }),
    ]);

    return (
      <AppLayout>
        <HourlyDriverPanel
          userName={session.name}
          hourlyRate={user?.hourlyRate || 0}
          vehicleInfo={user?.vehicleInfo}
          todayEntry={todayEntry}
          recentEntries={recentEntries}
          monthlySummary={summaryProps}
        />
      </AppLayout>
    );
  }

  if (session.role === "TRIP") {
    const [materials, routes, destinations, todayEntries, recentEntries] = await Promise.all([
      prisma.materialType.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
      prisma.routeTemplate.findMany({
        where: { active: true },
        include: { materialType: true },
        orderBy: { name: "asc" },
      }),
      prisma.destinationPoint.findMany({
        where: { active: true },
        orderBy: { name: "asc" },
      }),
      prisma.tripEntry.findMany({
        where: { userId: session.id, date: today },
        include: { materialType: true, routeTemplate: true },
      }),
      prisma.tripEntry.findMany({
        where: { userId: session.id },
        include: { materialType: true, routeTemplate: true },
        orderBy: { date: "desc" },
        take: 10,
      }),
    ]);

    return (
      <AppLayout>
        <TripDriverPanel
          userName={session.name}
          materials={materials}
          routes={routes}
          destinations={destinations}
          todayEntries={todayEntries}
          recentEntries={recentEntries}
          monthlySummary={summaryProps}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="text-center py-20">
        <p className="text-zinc-400">Эта страница доступна только для водителей</p>
      </div>
    </AppLayout>
  );
}
