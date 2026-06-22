"use client";

import { useState } from "react";
import { createUserAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

export function CreateUserForm() {
  const [role, setRole] = useState("HOURLY");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    setSuccess(false);
    const result = await createUserAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      (document.getElementById("create-user-form") as HTMLFormElement)?.reset();
      setRole("HOURLY");
    }
    setLoading(false);
  }

  return (
    <form id="create-user-form" action={handleSubmit} className="space-y-4">
      <Input name="name" label="ФИО" placeholder="Иванов Иван" required />
      <Input name="login" label="Логин" placeholder="ivanov" required />
      <Input name="password" type="password" label="Пароль" placeholder="••••••" required />
      <Select
        name="role"
        label="Тип сотрудника"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        required
      >
        <option value="HOURLY">Почасовой (спецтехника)</option>
        <option value="TRIP">Рейсовый водитель</option>
      </Select>
      {role === "HOURLY" && (
        <Input
          name="hourlyRate"
          type="number"
          label="Почасовая ставка (₸)"
          placeholder="2500"
          min="0"
          step="100"
          required
        />
      )}
      <Input name="vehicleInfo" label="Техника" placeholder="КамАЗ, Экскаватор..." />

      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300">
          Сотрудник успешно добавлен
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Добавить"}
      </Button>
    </form>
  );
}
