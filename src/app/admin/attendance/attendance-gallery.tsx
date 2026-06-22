"use client";

import { useState } from "react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { X, Camera } from "lucide-react";

interface AttendanceRecord {
  id: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  workedHours: number | null;
  clockInPhoto: string | null;
  clockOutPhoto: string | null;
  user: { name: string; vehicleInfo: string | null };
}

export function AttendanceGallery({ records }: { records: AttendanceRecord[] }) {
  const [selected, setSelected] = useState<{
    url: string;
    title: string;
    subtitle: string;
  } | null>(null);

  if (records.length === 0) {
    return (
      <p className="text-zinc-500 text-sm text-center py-12">
        Нет записей с фото
      </p>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {records.map((entry) => (
          <div
            key={entry.id}
            className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <p className="text-white font-semibold">{entry.user.name}</p>
                <p className="text-xs text-zinc-500">
                  {entry.user.vehicleInfo || "Спецтехника"} • {formatDate(entry.date)}
                  {entry.workedHours != null && ` • ${entry.workedHours} ч`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PhotoCard
                label="Приход"
                time={formatDateTime(entry.clockIn)}
                photo={entry.clockInPhoto}
                onClick={
                  entry.clockInPhoto
                    ? () =>
                        setSelected({
                          url: entry.clockInPhoto!,
                          title: `${entry.user.name} — приход`,
                          subtitle: formatDateTime(entry.clockIn),
                        })
                    : undefined
                }
              />
              <PhotoCard
                label="Уход"
                time={entry.clockOut ? formatDateTime(entry.clockOut) : "—"}
                photo={entry.clockOutPhoto}
                onClick={
                  entry.clockOutPhoto
                    ? () =>
                        setSelected({
                          url: entry.clockOutPhoto!,
                          title: `${entry.user.name} — уход`,
                          subtitle: entry.clockOut ? formatDateTime(entry.clockOut) : "",
                        })
                    : undefined
                }
              />
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute -top-12 right-0 text-white hover:text-zinc-300"
            >
              <X className="h-8 w-8" />
            </button>
            <div className="mb-3">
              <p className="text-white font-semibold">{selected.title}</p>
              <p className="text-sm text-zinc-400">{selected.subtitle}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.url}
              alt={selected.title}
              className="w-full rounded-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </>
  );
}

function PhotoCard({
  label,
  time,
  photo,
  onClick,
}: {
  label: string;
  time: string;
  photo: string | null;
  onClick?: () => void;
}) {
  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      <div className="px-3 py-2 bg-white/[0.03] border-b border-white/10 flex justify-between items-center">
        <span className="text-xs font-medium text-zinc-300">{label}</span>
        <span className="text-xs text-zinc-500">{time}</span>
      </div>
      {photo ? (
        <button type="button" onClick={onClick} className="w-full block group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt={label}
            className="w-full h-40 object-cover group-hover:opacity-90 transition-opacity"
          />
        </button>
      ) : (
        <div className="h-40 flex flex-col items-center justify-center bg-white/[0.02] text-zinc-600">
          <Camera className="h-8 w-8 mb-2" />
          <span className="text-xs">Нет фото</span>
        </div>
      )}
    </div>
  );
}
