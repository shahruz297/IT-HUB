"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface MonthPickerProps {
  defaultValue: string;
  basePath: string;
}

export function MonthPicker({ defaultValue, basePath }: MonthPickerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const month = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (month) {
      params.set("month", month);
    } else {
      params.delete("month");
    }
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <input
      type="month"
      defaultValue={defaultValue}
      onChange={handleChange}
      className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
    />
  );
}
