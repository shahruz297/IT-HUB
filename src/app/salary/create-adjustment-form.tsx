"use client";

import { useState } from "react";
import { createAdjustmentAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface User {
  id: string;
  name: string;
}

export function CreateAdjustmentForm({ users }: { users: User[] }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    setSuccess(false);
    const result = await createAdjustmentAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      (document.getElementById("adjustment-form") as HTMLFormElement)?.reset();
    }
    setLoading(false);
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <form id="adjustment-form" action={handleSubmit} className="space-y-4">
      <Select name="userId" label="Сотрудник" required>
        <option value="">Выберите сотрудника</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </Select>

      <Select name="type" label="Тип операции" required>
        <option value="">Выберите тип</option>
        <option value="ADVANCE">Аванс (выплачено)</option>
        <option value="FINE">Штраф</option>
        <option value="BONUS">Бонус</option>
      </Select>

      <Input
        name="amount"
        type="number"
        label="Сумма (₸)"
        placeholder="50000"
        min="0"
        step="1000"
        required
      />

      <Input name="date" type="date" label="Дата" defaultValue={today} required />

      <Textarea name="note" label="Примечание" placeholder="Комментарий..." />

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
          Операция добавлена
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Добавить"}
      </Button>
    </form>
  );
}
