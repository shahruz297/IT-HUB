"use client";

import { useState } from "react";
import { createMaterialAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

export function CreateMaterialForm() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    setSuccess(false);
    const result = await createMaterialAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      (document.getElementById("create-material-form") as HTMLFormElement)?.reset();
    }
    setLoading(false);
  }

  return (
    <form id="create-material-form" action={handleSubmit} className="space-y-4">
      <Input name="name" label="Название материала" placeholder="Асфальт" required />
      <Input
        name="pricePerTrip"
        type="number"
        label="Цена за рейс (₸)"
        placeholder="8000"
        min="0"
        step="500"
        required
      />

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
          Материал добавлен
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Добавить"}
      </Button>
    </form>
  );
}
