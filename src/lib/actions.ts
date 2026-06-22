"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  hashPassword,
  loginUser,
  requireRole,
  requireSession,
} from "@/lib/auth";
import {
  calculateHourlyEarnings,
  calculateTripEarnings,
  calculateWorkedHours,
} from "@/lib/calculations";
import { startOfDay } from "@/lib/utils";
import { getPhotoFromForm, saveClockPhoto } from "@/lib/upload-photo";
import type { AdjustmentType, Role } from "@/generated/prisma/client";

export async function loginAction(formData: FormData) {
  const login = String(formData.get("login") || "").trim();
  const password = String(formData.get("password") || "");

  if (!login || !password) {
    return { error: "Введите логин и пароль" };
  }

  const user = await loginUser(login, password);
  if (!user) {
    return { error: "Неверный логин или пароль" };
  }

  await createSession(user);

  if (user.role === "ADMIN") redirect("/admin");
  redirect("/driver");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function createUserAction(formData: FormData) {
  await requireRole("ADMIN");

  const login = String(formData.get("login") || "").trim();
  const password = String(formData.get("password") || "");
  const name = String(formData.get("name") || "").trim();
  const role = String(formData.get("role") || "") as Role;
  const hourlyRate = formData.get("hourlyRate")
    ? parseFloat(String(formData.get("hourlyRate")))
    : null;
  const vehicleInfo = String(formData.get("vehicleInfo") || "").trim() || null;

  if (!login || !password || !name || !role) {
    return { error: "Заполните все обязательные поля" };
  }

  const existing = await prisma.user.findUnique({ where: { login } });
  if (existing) {
    return { error: "Пользователь с таким логином уже существует" };
  }

  await prisma.user.create({
    data: {
      login,
      password: await hashPassword(password),
      name,
      role,
      hourlyRate: role === "HOURLY" ? hourlyRate : null,
      vehicleInfo,
    },
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function deleteUserAction(userId: string) {
  await requireRole("ADMIN");
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/users");
}

export async function createMaterialAction(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") || "").trim();
  const pricePerTrip = parseFloat(String(formData.get("pricePerTrip") || "0"));

  if (!name || !pricePerTrip) {
    return { error: "Заполните все поля" };
  }

  await prisma.materialType.create({
    data: { name, pricePerTrip },
  });

  revalidatePath("/admin/materials");
  return { success: true };
}

export async function updateMaterialAction(formData: FormData) {
  await requireRole("ADMIN");

  const id = String(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const pricePerTrip = parseFloat(String(formData.get("pricePerTrip") || "0"));

  await prisma.materialType.update({
    where: { id },
    data: { name, pricePerTrip },
  });

  revalidatePath("/admin/materials");
  return { success: true };
}

export async function createRouteAction(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") || "").trim();
  const fromPoint = String(formData.get("fromPoint") || "").trim();
  const materialTypeId = String(formData.get("materialTypeId") || "");

  if (!name || !fromPoint || !materialTypeId) {
    return { error: "Заполните все поля" };
  }

  await prisma.routeTemplate.create({
    data: { name, fromPoint, materialTypeId },
  });

  revalidatePath("/admin/routes");
  return { success: true };
}

export async function createDestinationAction(formData: FormData) {
  await requireRole("ADMIN");

  const name = String(formData.get("name") || "").trim();

  if (!name) {
    return { error: "Введите название точки доставки" };
  }

  await prisma.destinationPoint.create({
    data: { name },
  });

  revalidatePath("/admin/destinations");
  return { success: true };
}

export async function clockInAction(formData: FormData) {
  const session = await requireSession();
  if (session.role !== "HOURLY") {
    return { error: "Доступно только для почасовых водителей" };
  }

  const photo = getPhotoFromForm(formData);
  if (!photo) {
    return { error: "Сделайте фото для подтверждения прихода" };
  }

  const today = startOfDay();
  const existing = await prisma.timeEntry.findUnique({
    where: { userId_date: { userId: session.id, date: today } },
  });

  if (existing) {
    return { error: "Смена уже открыта сегодня" };
  }

  let clockInPhoto: string;
  try {
    clockInPhoto = await saveClockPhoto(photo, "in");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Ошибка загрузки фото" };
  }

  try {
    await prisma.timeEntry.create({
      data: {
        userId: session.id,
        date: today,
        clockIn: new Date(),
        clockInPhoto,
      },
    });
  } catch (e) {
    console.error("clockInAction error:", e);
    return { error: "Не удалось сохранить смену. Перезапустите сервер (npm run dev)" };
  }

  revalidatePath("/driver");
  revalidatePath("/admin/attendance");
  return { success: true };
}

export async function clockOutAction(formData: FormData) {
  const session = await requireSession();
  if (session.role !== "HOURLY") {
    return { error: "Доступно только для почасовых водителей" };
  }

  const hadLunch = formData.get("hadLunch") === "on";
  const photo = getPhotoFromForm(formData);
  if (!photo) {
    return { error: "Сделайте фото для подтверждения ухода" };
  }

  const today = startOfDay();

  const entry = await prisma.timeEntry.findUnique({
    where: { userId_date: { userId: session.id, date: today } },
    include: { user: true },
  });

  if (!entry || entry.clockOut) {
    return { error: "Смена не открыта или уже закрыта" };
  }

  const clockOut = new Date();
  const workedHours = calculateWorkedHours(entry.clockIn, clockOut, hadLunch);
  const hourlyRate = entry.user.hourlyRate || 0;
  const earnedAmount = calculateHourlyEarnings(workedHours, hourlyRate);

  let clockOutPhoto: string;
  try {
    clockOutPhoto = await saveClockPhoto(photo, "out");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Ошибка загрузки фото" };
  }

  try {
    await prisma.timeEntry.update({
      where: { id: entry.id },
      data: { clockOut, hadLunch, workedHours, earnedAmount, clockOutPhoto },
    });
  } catch (e) {
    console.error("clockOutAction error:", e);
    return { error: "Не удалось закрыть смену. Перезапустите сервер (npm run dev)" };
  }

  revalidatePath("/driver");
  revalidatePath("/admin/attendance");
  return { success: true, workedHours, earnedAmount };
}

export async function createTripAction(formData: FormData) {
  const session = await requireSession();
  if (session.role !== "TRIP") {
    return { error: "Доступно только для рейсовых водителей" };
  }

  const materialTypeId = String(formData.get("materialTypeId") || "");
  const routeTemplateId =
    String(formData.get("routeTemplateId") || "") || null;
  const destinationPointId =
    String(formData.get("destinationPointId") || "") || null;
  const toPointManual = String(formData.get("toPoint") || "").trim();
  const tripCount = parseInt(String(formData.get("tripCount") || "0"), 10);

  if (!materialTypeId || !tripCount || tripCount < 1) {
    return { error: "Заполните все обязательные поля" };
  }

  let toPoint = toPointManual;
  if (destinationPointId) {
    const dest = await prisma.destinationPoint.findUnique({
      where: { id: destinationPointId },
    });
    if (dest) toPoint = dest.name;
  }

  if (!toPoint) {
    return { error: "Укажите точку Б (доставку)" };
  }

  if (!routeTemplateId) {
    return { error: "Выберите точку А (загрузку)" };
  }

  const material = await prisma.materialType.findUnique({
    where: { id: materialTypeId },
  });

  if (!material) {
    return { error: "Материал не найден" };
  }

  const earnedAmount = calculateTripEarnings(tripCount, material.pricePerTrip);
  const today = startOfDay();

  await prisma.tripEntry.create({
    data: {
      userId: session.id,
      date: today,
      materialTypeId,
      routeTemplateId,
      destinationPointId,
      toPoint,
      tripCount,
      earnedAmount,
    },
  });

  revalidatePath("/driver");
  return { success: true, earnedAmount };
}

export async function createAdjustmentAction(formData: FormData) {
  await requireRole("ADMIN");

  const userId = String(formData.get("userId") || "");
  const type = String(formData.get("type") || "") as AdjustmentType;
  const amount = parseFloat(String(formData.get("amount") || "0"));
  const note = String(formData.get("note") || "").trim() || null;
  const dateStr = String(formData.get("date") || "");

  if (!userId || !type || !amount) {
    return { error: "Заполните все обязательные поля" };
  }

  await prisma.salaryAdjustment.create({
    data: {
      userId,
      type,
      amount,
      note,
      date: dateStr ? new Date(dateStr) : new Date(),
    },
  });

  revalidatePath("/salary");
  return { success: true };
}
