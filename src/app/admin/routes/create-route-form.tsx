"use client";

import { useState } from "react";
import { createRouteAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface Material {
  id: string;
  name: string;
}

export function CreateRouteForm({ materials }: { materials: Material[] }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    setSuccess(false);
    const result = await createRouteAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      (document.getElementById("create-route-form") as HTMLFormElement)?.reset();
    }
    setLoading(false);
  }

  return (
    <form id="create-route-form" action={handleSubmit} className="space-y-4">
      <Input name="name" label="Название" placeholder="Асфальтобетонный завод №1" required />
      <Input name="fromPoint" label="Точка А (загрузка)" placeholder="Асфальтобетонный завод" required />
      <Select name="materialTypeId" label="Материал" required>
        <option value="">Выберите материал</option>
        {materials.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </Select>

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
          Точка загрузки добавлена
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Добавить"}
      </Button>
    </form>
  );
}
