import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay, formatMonth, monthKey, startOfMonth } from "@/lib/utils";

export async function getDashboardStats() {
  const today = startOfDay();
  const todayEnd = endOfDay();

  const [
    totalUsers,
    hourlyDrivers,
    tripDrivers,
    todayTimeEntries,
    todayTripEntries,
    totalEarnedToday,
  ] = await Promise.all([
    prisma.user.count({ where: { role: { not: "ADMIN" } } }),
    prisma.user.count({ where: { role: "HOURLY" } }),
    prisma.user.count({ where: { role: "TRIP" } }),
    prisma.timeEntry.count({
      where: { date: { gte: today, lte: todayEnd } },
    }),
    prisma.tripEntry.count({
      where: { date: { gte: today, lte: todayEnd } },
    }),
    getTotalEarnedForPeriod(today, todayEnd),
  ]);

  return {
    totalUsers,
    hourlyDrivers,
    tripDrivers,
    todayTimeEntries,
    todayTripEntries,
    totalEarnedToday,
  };
}

export async function getTotalEarnedForPeriod(from: Date, to: Date) {
  const [timeEarnings, tripEarnings] = await Promise.all([
    prisma.timeEntry.aggregate({
      where: {
        date: { gte: from, lte: to },
        earnedAmount: { not: null },
      },
      _sum: { earnedAmount: true },
    }),
    prisma.tripEntry.aggregate({
      where: { date: { gte: from, lte: to } },
      _sum: { earnedAmount: true },
    }),
  ]);

  return (timeEarnings._sum.earnedAmount || 0) + (tripEarnings._sum.earnedAmount || 0);
}

export async function getReportData(from: Date, to: Date) {
  const [timeEntries, tripEntries] = await Promise.all([
    prisma.timeEntry.findMany({
      where: { date: { gte: from, lte: to }, clockOut: { not: null } },
      include: { user: true },
      orderBy: { date: "desc" },
    }),
    prisma.tripEntry.findMany({
      where: { date: { gte: from, lte: to } },
      include: { user: true, materialType: true, routeTemplate: true },
      orderBy: { date: "desc" },
    }),
  ]);

  const totalHours = timeEntries.reduce(
    (sum, e) => sum + (e.workedHours || 0),
    0
  );
  const totalTrips = tripEntries.reduce((sum, e) => sum + e.tripCount, 0);
  const totalEarned =
    timeEntries.reduce((sum, e) => sum + (e.earnedAmount || 0), 0) +
    tripEntries.reduce((sum, e) => sum + e.earnedAmount, 0);

  return { timeEntries, tripEntries, totalHours, totalTrips, totalEarned };
}

export async function getAnalyticsData(from: Date, to: Date) {
  const [timeEntries, tripEntries] = await Promise.all([
    prisma.timeEntry.findMany({
      where: { date: { gte: from, lte: to }, clockOut: { not: null } },
      include: { user: true },
    }),
    prisma.tripEntry.findMany({
      where: { date: { gte: from, lte: to } },
      include: { user: true, materialType: true },
    }),
  ]);

  const hoursByUser = new Map<string, { name: string; hours: number }>();
  for (const entry of timeEntries) {
    const current = hoursByUser.get(entry.userId) || {
      name: entry.user.name,
      hours: 0,
    };
    current.hours += entry.workedHours || 0;
    hoursByUser.set(entry.userId, current);
  }

  const tripsByUser = new Map<string, { name: string; trips: number; earned: number }>();
  for (const entry of tripEntries) {
    const current = tripsByUser.get(entry.userId) || {
      name: entry.user.name,
      trips: 0,
      earned: 0,
    };
    current.trips += entry.tripCount;
    current.earned += entry.earnedAmount;
    tripsByUser.set(entry.userId, current);
  }

  const materialStats = new Map<string, { name: string; trips: number; earned: number }>();
  for (const entry of tripEntries) {
    const current = materialStats.get(entry.materialTypeId) || {
      name: entry.materialType.name,
      trips: 0,
      earned: 0,
    };
    current.trips += entry.tripCount;
    current.earned += entry.earnedAmount;
    materialStats.set(entry.materialTypeId, current);
  }

  const topHours = [...hoursByUser.values()].sort((a, b) => b.hours - a.hours);
  const topTrips = [...tripsByUser.values()].sort((a, b) => b.trips - a.trips);
  const topMaterials = [...materialStats.values()].sort(
    (a, b) => b.trips - a.trips
  );

  return { topHours, topTrips, topMaterials };
}

export async function getSalaryData(from: Date, to: Date) {
  const users = await prisma.user.findMany({
    where: { role: { not: "ADMIN" } },
    include: {
      timeEntries: {
        where: { date: { gte: from, lte: to }, earnedAmount: { not: null } },
      },
      tripEntries: {
        where: { date: { gte: from, lte: to } },
      },
      salaryAdjustments: {
        where: { date: { gte: from, lte: to } },
      },
    },
  });

  const salaryRows = users.map((user) => {
    const earnedFromHours = user.timeEntries.reduce(
      (sum, e) => sum + (e.earnedAmount || 0),
      0
    );
    const earnedFromTrips = user.tripEntries.reduce(
      (sum, e) => sum + e.earnedAmount,
      0
    );
    const totalEarned = earnedFromHours + earnedFromTrips;

    let advances = 0;
    let fines = 0;
    let bonuses = 0;

    for (const adj of user.salaryAdjustments) {
      if (adj.type === "ADVANCE") advances += adj.amount;
      if (adj.type === "FINE") fines += adj.amount;
      if (adj.type === "BONUS") bonuses += adj.amount;
    }

    const toPay = totalEarned + bonuses - fines;
    const paid = advances;
    const remaining = toPay - paid;

    return {
      userId: user.id,
      name: user.name,
      role: user.role,
      earnedFromHours,
      earnedFromTrips,
      totalEarned,
      bonuses,
      fines,
      advances,
      toPay,
      paid,
      remaining,
    };
  });

  const totals = salaryRows.reduce(
    (acc, row) => ({
      totalEarned: acc.totalEarned + row.totalEarned,
      totalToPay: acc.totalToPay + row.toPay,
      totalPaid: acc.totalPaid + row.paid,
      totalRemaining: acc.totalRemaining + row.remaining,
    }),
    { totalEarned: 0, totalToPay: 0, totalPaid: 0, totalRemaining: 0 }
  );

  return { salaryRows, totals };
}

export interface DriverEarningsSummary {
  totalEarned: number;
  earnedFromHours: number;
  earnedFromTrips: number;
  totalHours: number;
  totalTrips: number;
  bonuses: number;
  fines: number;
  advances: number;
  toPay: number;
  remaining: number;
}

export async function getDriverEarningsSummary(
  userId: string,
  role: "HOURLY" | "TRIP",
  from: Date,
  to: Date
): Promise<DriverEarningsSummary> {
  const [timeEntries, tripEntries, adjustments] = await Promise.all([
    role === "HOURLY"
      ? prisma.timeEntry.findMany({
          where: {
            userId,
            date: { gte: from, lte: to },
            clockOut: { not: null },
          },
        })
      : Promise.resolve([]),
    role === "TRIP"
      ? prisma.tripEntry.findMany({
          where: { userId, date: { gte: from, lte: to } },
        })
      : Promise.resolve([]),
    prisma.salaryAdjustment.findMany({
      where: { userId, date: { gte: from, lte: to } },
    }),
  ]);

  const earnedFromHours = timeEntries.reduce(
    (sum, e) => sum + (e.earnedAmount || 0),
    0
  );
  const earnedFromTrips = tripEntries.reduce(
    (sum, e) => sum + e.earnedAmount,
    0
  );
  const totalHours = timeEntries.reduce(
    (sum, e) => sum + (e.workedHours || 0),
    0
  );
  const totalTrips = tripEntries.reduce((sum, e) => sum + e.tripCount, 0);

  let advances = 0;
  let fines = 0;
  let bonuses = 0;

  for (const adj of adjustments) {
    if (adj.type === "ADVANCE") advances += adj.amount;
    if (adj.type === "FINE") fines += adj.amount;
    if (adj.type === "BONUS") bonuses += adj.amount;
  }

  const totalEarned = earnedFromHours + earnedFromTrips;
  const toPay = totalEarned + bonuses - fines;
  const remaining = toPay - advances;

  return {
    totalEarned,
    earnedFromHours,
    earnedFromTrips,
    totalHours,
    totalTrips,
    bonuses,
    fines,
    advances,
    toPay,
    remaining,
  };
}

export interface DriverDailyRecord {
  date: Date;
  hours: number | null;
  trips: number | null;
  earned: number;
  hadLunch?: boolean;
  details?: string;
}

export async function getDriverDailyHistory(
  userId: string,
  role: "HOURLY" | "TRIP"
): Promise<DriverDailyRecord[]> {
  if (role === "HOURLY") {
    const entries = await prisma.timeEntry.findMany({
      where: { userId, clockOut: { not: null } },
      orderBy: { date: "desc" },
    });

    return entries.map((e) => ({
      date: e.date,
      hours: e.workedHours || 0,
      trips: null,
      earned: e.earnedAmount || 0,
      hadLunch: e.hadLunch,
    }));
  }

  const entries = await prisma.tripEntry.findMany({
    where: { userId },
    include: { materialType: true, routeTemplate: true },
    orderBy: { date: "desc" },
  });

  const byDate = new Map<string, DriverDailyRecord>();

  for (const entry of entries) {
    const key = startOfDay(entry.date).toISOString();
    const current = byDate.get(key) || {
      date: startOfDay(entry.date),
      hours: null,
      trips: 0,
      earned: 0,
      details: "",
    };
    current.trips = (current.trips || 0) + entry.tripCount;
    current.earned += entry.earnedAmount;
    const from = entry.routeTemplate?.fromPoint || "—";
    const part = `${entry.materialType.name}: ${entry.tripCount} (${from} → ${entry.toPoint})`;
    current.details = current.details
      ? `${current.details}; ${part}`
      : part;
    byDate.set(key, current);
  }

  return [...byDate.values()].sort(
    (a, b) => b.date.getTime() - a.date.getTime()
  );
}

export interface DriverMonthlyRecord {
  month: Date;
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

export async function getDriverMonthlyHistory(
  userId: string,
  role: "HOURLY" | "TRIP"
): Promise<DriverMonthlyRecord[]> {
  const [timeEntries, tripEntries, adjustments] = await Promise.all([
    role === "HOURLY"
      ? prisma.timeEntry.findMany({
          where: { userId, clockOut: { not: null } },
        })
      : Promise.resolve([]),
    role === "TRIP"
      ? prisma.tripEntry.findMany({ where: { userId } })
      : Promise.resolve([]),
    prisma.salaryAdjustment.findMany({ where: { userId } }),
  ]);

  const months = new Map<string, DriverMonthlyRecord>();

  function getOrCreate(date: Date): DriverMonthlyRecord {
    const monthStart = startOfMonth(date);
    const key = monthKey(monthStart);
    if (!months.has(key)) {
      months.set(key, {
        month: monthStart,
        monthLabel: formatMonth(monthStart),
        hours: role === "HOURLY" ? 0 : null,
        trips: role === "TRIP" ? 0 : null,
        earned: 0,
        bonuses: 0,
        fines: 0,
        advances: 0,
        toPay: 0,
        remaining: 0,
      });
    }
    return months.get(key)!;
  }

  for (const entry of timeEntries) {
    const record = getOrCreate(entry.date);
    record.earned += entry.earnedAmount || 0;
    record.hours = (record.hours || 0) + (entry.workedHours || 0);
  }

  for (const entry of tripEntries) {
    const record = getOrCreate(entry.date);
    record.earned += entry.earnedAmount;
    record.trips = (record.trips || 0) + entry.tripCount;
  }

  for (const adj of adjustments) {
    const record = getOrCreate(adj.date);
    if (adj.type === "BONUS") record.bonuses += adj.amount;
    if (adj.type === "FINE") record.fines += adj.amount;
    if (adj.type === "ADVANCE") record.advances += adj.amount;
  }

  for (const record of months.values()) {
    record.toPay = record.earned + record.bonuses - record.fines;
    record.remaining = record.toPay - record.advances;
  }

  return [...months.values()].sort(
    (a, b) => b.month.getTime() - a.month.getTime()
  );
}
