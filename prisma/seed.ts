import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import path from "path";

function getDatabaseUrl(): string {
  const envUrl = process.env.DATABASE_URL;
  if (envUrl?.startsWith("file:")) {
    const relativePath = envUrl.replace("file:", "");
    const absolutePath = path.isAbsolute(relativePath)
      ? relativePath
      : path.join(process.cwd(), relativePath);
    return `file:${absolutePath}`;
  }
  return `file:${path.join(process.cwd(), "dev.db")}`;
}

const adapter = new PrismaBetterSqlite3({ url: getDatabaseUrl() });
const prisma = new PrismaClient({ adapter });

function startOfDay(daysAgo = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(0, 0, 0, 0);
  return d;
}

function atTime(daysAgo: number, hours: number, minutes = 0): Date {
  const d = startOfDay(daysAgo);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function calcHours(clockIn: Date, clockOut: Date, hadLunch: boolean): number {
  let h = (clockOut.getTime() - clockIn.getTime()) / 3600000;
  if (hadLunch) h = Math.max(0, h - 1);
  return Math.round(h * 100) / 100;
}

async function main() {
  console.log("Очистка рабочих данных...");
  await prisma.salaryAdjustment.deleteMany();
  await prisma.tripEntry.deleteMany();
  await prisma.timeEntry.deleteMany();

  const pw = async (p: string) => bcrypt.hash(p, 10);

  const admin = await prisma.user.upsert({
    where: { login: "admin" },
    update: {},
    create: {
      login: "admin",
      password: await pw("admin123"),
      name: "Главный администратор",
      role: "ADMIN",
    },
  });

  const hourly1 = await prisma.user.upsert({
    where: { login: "driver_hourly" },
    update: { hourlyRate: 2500 },
    create: {
      login: "driver_hourly",
      password: await pw("driver1"),
      name: "Алексей Иванов",
      role: "HOURLY",
      hourlyRate: 2500,
      vehicleInfo: "Экскаватор CAT 320",
    },
  });

  const hourly2 = await prisma.user.upsert({
    where: { login: "driver_hourly2" },
    update: { hourlyRate: 2800 },
    create: {
      login: "driver_hourly2",
      password: await pw("driver1"),
      name: "Дмитрий Козлов",
      role: "HOURLY",
      hourlyRate: 2800,
      vehicleInfo: "Погрузчик JCB 457",
    },
  });

  const trip1 = await prisma.user.upsert({
    where: { login: "driver_trip" },
    update: {},
    create: {
      login: "driver_trip",
      password: await pw("driver2"),
      name: "Сергей Петров",
      role: "TRIP",
      vehicleInfo: "КамАЗ 65115",
    },
  });

  const trip2 = await prisma.user.upsert({
    where: { login: "driver_trip2" },
    update: {},
    create: {
      login: "driver_trip2",
      password: await pw("driver2"),
      name: "Нурлан Беков",
      role: "TRIP",
      vehicleInfo: "МАЗ 6312",
    },
  });

  const asphalt = await prisma.materialType.upsert({
    where: { id: "asphalt-default" },
    update: { pricePerTrip: 8000 },
    create: { id: "asphalt-default", name: "Асфальт", pricePerTrip: 8000 },
  });

  const soil = await prisma.materialType.upsert({
    where: { id: "soil-default" },
    update: { pricePerTrip: 5000 },
    create: { id: "soil-default", name: "Грунт", pricePerTrip: 5000 },
  });

  const sand = await prisma.materialType.upsert({
    where: { id: "sand-default" },
    update: { pricePerTrip: 4500 },
    create: { id: "sand-default", name: "Песок", pricePerTrip: 4500 },
  });

  const routeAsphalt = await prisma.routeTemplate.upsert({
    where: { id: "route-asphalt-1" },
    update: {},
    create: {
      id: "route-asphalt-1",
      name: "Асфальтобетонный завод №1",
      fromPoint: "Асфальтобетонный завод №1",
      materialTypeId: asphalt.id,
    },
  });

  const routeSoil = await prisma.routeTemplate.upsert({
    where: { id: "route-soil-1" },
    update: {},
    create: {
      id: "route-soil-1",
      name: "Карьер «Восточный»",
      fromPoint: "Карьер «Восточный»",
      materialTypeId: soil.id,
    },
  });

  const routeSand = await prisma.routeTemplate.upsert({
    where: { id: "route-sand-1" },
    update: {},
    create: {
      id: "route-sand-1",
      name: "Песчаный карьер «Южный»",
      fromPoint: "Песчаный карьер «Южный»",
      materialTypeId: sand.id,
    },
  });

  const dest1 = await prisma.destinationPoint.upsert({
    where: { id: "dest-1" },
    update: {},
    create: { id: "dest-1", name: "Стройплощадка «ЖК Север»" },
  });

  const dest2 = await prisma.destinationPoint.upsert({
    where: { id: "dest-2" },
    update: {},
    create: { id: "dest-2", name: "Стройплощадка «Центр»" },
  });

  const dest3 = await prisma.destinationPoint.upsert({
    where: { id: "dest-3" },
    update: {},
    create: { id: "dest-3", name: "Дорожный участок №5" },
  });

  const dest4 = await prisma.destinationPoint.upsert({
    where: { id: "dest-4" },
    update: {},
    create: { id: "dest-4", name: "Объект «Алматы-Туран»" },
  });

  console.log("Генерация смен (почасовые)...");

  const hourlyDrivers = [
    { user: hourly1, rate: 2500, inH: 8, inM: 0, outH: 18, outM: 0 },
    { user: hourly2, rate: 2800, inH: 7, inM: 30, outH: 17, outM: 30 },
  ];

  for (let daysAgo = 1; daysAgo <= 45; daysAgo++) {
    const dow = startOfDay(daysAgo).getDay();
    if (dow === 0) continue;

    for (const { user, rate, inH, inM, outH, outM } of hourlyDrivers) {
      if (daysAgo % 7 === 0 && user.id === hourly2.id) continue;

      const hadLunch = daysAgo % 3 !== 0;
      const clockIn = atTime(daysAgo, inH, inM);
      const clockOut = atTime(daysAgo, outH, outM);
      const workedHours = calcHours(clockIn, clockOut, hadLunch);
      const earnedAmount = Math.round(workedHours * rate);

      await prisma.timeEntry.create({
        data: {
          userId: user.id,
          date: startOfDay(daysAgo),
          clockIn,
          clockOut,
          hadLunch,
          workedHours,
          earnedAmount,
        },
      });
    }
  }

  console.log("Генерация рейсов...");

  const tripPlans = [
    {
      userId: trip1.id,
      routeId: routeAsphalt.id,
      materialId: asphalt.id,
      price: 8000,
      destinations: [
        { id: dest1.id, name: dest1.name, trips: [4, 5, 3, 6, 4] },
        { id: dest2.id, name: dest2.name, trips: [2, 3, 2, 4, 3] },
        { id: dest3.id, name: dest3.name, trips: [1, 2, 3, 2, 1] },
      ],
    },
    {
      userId: trip2.id,
      routeId: routeSoil.id,
      materialId: soil.id,
      price: 5000,
      destinations: [
        { id: dest1.id, name: dest1.name, trips: [3, 4, 5, 3, 4] },
        { id: dest4.id, name: dest4.name, trips: [2, 2, 3, 2, 2] },
      ],
    },
    {
      userId: trip1.id,
      routeId: routeSand.id,
      materialId: sand.id,
      price: 4500,
      destinations: [
        { id: dest2.id, name: dest2.name, trips: [2, 1, 2, 3, 2] },
        { id: null, name: "Склад временного хранения", trips: [1, 0, 1, 1, 0] },
      ],
    },
  ];

  for (let daysAgo = 1; daysAgo <= 30; daysAgo++) {
    const dow = startOfDay(daysAgo).getDay();
    if (dow === 0) continue;

    const weekIdx = Math.floor((daysAgo - 1) / 7) % 5;

    for (const plan of tripPlans) {
      for (const dest of plan.destinations) {
        const tripCount = dest.trips[weekIdx] ?? dest.trips[0];
        if (tripCount < 1) continue;

        await prisma.tripEntry.create({
          data: {
            userId: plan.userId,
            date: startOfDay(daysAgo),
            materialTypeId: plan.materialId,
            routeTemplateId: plan.routeId,
            destinationPointId: dest.id,
            toPoint: dest.name,
            tripCount,
            earnedAmount: tripCount * plan.price,
          },
        });
      }
    }
  }

  console.log("Генерация зарплатных операций...");

  const adjustments = [
    { userId: hourly1.id, type: "ADVANCE" as const, amount: 120000, daysAgo: 5, note: "Аванс за первую половину месяца" },
    { userId: hourly2.id, type: "ADVANCE" as const, amount: 100000, daysAgo: 5, note: "Аванс" },
    { userId: trip1.id, type: "ADVANCE" as const, amount: 150000, daysAgo: 6, note: "Аванс" },
    { userId: trip2.id, type: "ADVANCE" as const, amount: 130000, daysAgo: 6, note: "Аванс" },
    { userId: hourly1.id, type: "BONUS" as const, amount: 15000, daysAgo: 10, note: "За перевыполнение плана" },
    { userId: trip1.id, type: "BONUS" as const, amount: 20000, daysAgo: 8, note: "Бонус за рейсы" },
    { userId: trip2.id, type: "BONUS" as const, amount: 10000, daysAgo: 12, note: "Бонус" },
    { userId: hourly2.id, type: "FINE" as const, amount: 5000, daysAgo: 15, note: "Опоздание на смену" },
    { userId: trip2.id, type: "FINE" as const, amount: 8000, daysAgo: 14, note: "Повреждение техники" },
    { userId: hourly1.id, type: "ADVANCE" as const, amount: 80000, daysAgo: 25, note: "Аванс (прошлый месяц)" },
    { userId: trip1.id, type: "ADVANCE" as const, amount: 90000, daysAgo: 28, note: "Аванс (прошлый месяц)" },
  ];

  for (const adj of adjustments) {
    await prisma.salaryAdjustment.create({
      data: {
        userId: adj.userId,
        type: adj.type,
        amount: adj.amount,
        date: startOfDay(adj.daysAgo),
        note: adj.note,
      },
    });
  }

  const [timeCount, tripCount, adjCount] = await Promise.all([
    prisma.timeEntry.count(),
    prisma.tripEntry.count(),
    prisma.salaryAdjustment.count(),
  ]);

  console.log("\n✓ Демо-данные загружены!");
  console.log(`  Смен: ${timeCount} | Рейсов: ${tripCount} | Зарплатных операций: ${adjCount}`);
  console.log("\nЛогины:");
  console.log("  admin / admin123");
  console.log("  driver_hourly / driver1  (Алексей)");
  console.log("  driver_hourly2 / driver1 (Дмитрий)");
  console.log("  driver_trip / driver2    (Сергей)");
  console.log("  driver_trip2 / driver2   (Нурлан)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
