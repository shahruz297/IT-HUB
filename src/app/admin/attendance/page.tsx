import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AttendanceGallery } from "./attendance-gallery";
import { Camera } from "lucide-react";

export default async function AttendancePage() {
  await requireRole("ADMIN");

  const entries = await prisma.timeEntry.findMany({
    where: {
      OR: [{ clockInPhoto: { not: null } }, { clockOutPhoto: { not: null } }],
    },
    include: { user: true },
    orderBy: { date: "desc" },
    take: 50,
  });

  const serialized = entries.map((e) => ({
    id: e.id,
    date: e.date.toISOString(),
    clockIn: e.clockIn.toISOString(),
    clockOut: e.clockOut?.toISOString() ?? null,
    workedHours: e.workedHours,
    clockInPhoto: e.clockInPhoto,
    clockOutPhoto: e.clockOutPhoto,
    user: { name: e.user.name, vehicleInfo: e.user.vehicleInfo },
  }));

  const withPhotos = entries.filter((e) => e.clockInPhoto || e.clockOutPhoto).length;
  const missingOut = entries.filter((e) => e.clockInPhoto && !e.clockOutPhoto && e.clockOut).length;

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Camera className="h-8 w-8 text-blue-400" />
            Контроль смен
          </h1>
          <p className="text-zinc-400 mt-1">
            Фото подтверждения прихода и ухода почасовых работников
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 max-w-lg">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
            <p className="text-xs text-zinc-500">Записей с фото</p>
            <p className="text-2xl font-bold text-white mt-1">{withPhotos}</p>
          </div>
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-center">
            <p className="text-xs text-zinc-500">Без фото при уходе</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">{missingOut}</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Фото смен (последние 50)</CardTitle>
          </CardHeader>
          <CardContent>
            <AttendanceGallery records={serialized} />
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
