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

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { login: "admin" },
    update: {},
    create: {
      login: "admin",
      password: adminPassword,
      name: "Главный администратор",
      role: "ADMIN",
    },
  });

  const hourlyPassword = await bcrypt.hash("driver1", 10);
  const hourlyDriver = await prisma.user.upsert({
    where: { login: "driver_hourly" },
    update: {},
    create: {
      login: "driver_hourly",
      password: hourlyPassword,
      name: "Алексей Иванов",
      role: "HOURLY",
      hourlyRate: 2500,
      vehicleInfo: "Экскаватор CAT 320",
    },
  });

  const tripPassword = await bcrypt.hash("driver2", 10);
  const tripDriver = await prisma.user.upsert({
    where: { login: "driver_trip" },
    update: {},
    create: {
      login: "driver_trip",
      password: tripPassword,
      name: "Сергей Петров",
      role: "TRIP",
      vehicleInfo: "КамАЗ 65115",
    },
  });

  const asphalt = await prisma.materialType.upsert({
    where: { id: "asphalt-default" },
    update: {},
    create: {
      id: "asphalt-default",
      name: "Асфальт",
      pricePerTrip: 8000,
    },
  });

  const soil = await prisma.materialType.upsert({
    where: { id: "soil-default" },
    update: {},
    create: {
      id: "soil-default",
      name: "Грунт",
      pricePerTrip: 5000,
    },
  });

  await prisma.routeTemplate.upsert({
    where: { id: "route-asphalt-1" },
    update: { name: "Асфальтобетонный завод №1", fromPoint: "Асфальтобетонный завод №1", materialTypeId: asphalt.id },
    create: {
      id: "route-asphalt-1",
      name: "Асфальтобетонный завод №1",
      fromPoint: "Асфальтобетонный завод №1",
      materialTypeId: asphalt.id,
    },
  });

  await prisma.routeTemplate.upsert({
    where: { id: "route-soil-1" },
    update: { name: "Карьер «Восточный»", fromPoint: "Карьер «Восточный»", materialTypeId: soil.id },
    create: {
      id: "route-soil-1",
      name: "Карьер «Восточный»",
      fromPoint: "Карьер «Восточный»",
      materialTypeId: soil.id,
    },
  });

  await prisma.destinationPoint.upsert({
    where: { id: "dest-1" },
    update: {},
    create: { id: "dest-1", name: "Стройплощадка «ЖК Север»" },
  });

  await prisma.destinationPoint.upsert({
    where: { id: "dest-2" },
    update: {},
    create: { id: "dest-2", name: "Стройплощадка «Центр»" },
  });

  await prisma.destinationPoint.upsert({
    where: { id: "dest-3" },
    update: {},
    create: { id: "dest-3", name: "Дорожный участок №5" },
  });

  console.log("Seed completed:");
  console.log("  Admin: admin / admin123");
  console.log("  Hourly driver: driver_hourly / driver1");
  console.log("  Trip driver: driver_trip / driver2");
  console.log({ admin: admin.login, hourlyDriver: hourlyDriver.login, tripDriver: tripDriver.login });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
