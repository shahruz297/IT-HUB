"use client";

import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

interface DateFilterProps {
  from: Date;
  to: Date;
}

export function DateFilter({ from, to }: DateFilterProps) {
  const router = useRouter();
  const fromStr = from.toISOString().split("T")[0];
  const toStr = to.toISOString().split("T")[0];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fromDate = formData.get("from") as string;
    const toDate = formData.get("to") as string;
    router.push(`?from=${fromDate}&to=${toDate}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <Input
        name="from"
        type="date"
        label="С"
        defaultValue={fromStr}
        className="w-40"
      />
      <Input
        name="to"
        type="date"
        label="По"
        defaultValue={toStr}
        className="w-40"
      />
      <Button type="submit" variant="secondary" size="md">
        <Search className="h-4 w-4" />
        Показать
      </Button>
    </form>
  );
}
