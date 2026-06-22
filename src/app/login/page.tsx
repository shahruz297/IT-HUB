"use client";

import { useState } from "react";
import { loginAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HardHat, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    const result = await loginAction(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0b] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md mx-4 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 mb-4 shadow-lg shadow-blue-500/30">
            <HardHat className="h-8 w-8 text-yellow-300" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">IT-Hub</h1>
          <p className="text-zinc-400 mt-2">Система управления логистикой</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-white mb-6">Вход в систему</h2>

          <form id="login-form" action={handleSubmit} className="space-y-4">
            <Input
              name="login"
              label="Логин"
              placeholder="Введите логин"
              required
              autoComplete="username"
            />
            <Input
              name="password"
              type="password"
              label="Пароль"
              placeholder="Введите пароль"
              required
              autoComplete="current-password"
            />

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Вход...
                </>
              ) : (
                "Войти"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
            <p className="text-xs text-zinc-500 text-center">Демо-аккаунты (нажмите, чтобы подставить)</p>
            <div className="space-y-2 text-xs">
              {[
                { login: "admin", password: "admin123", label: "Админ" },
                { login: "driver_hourly", password: "driver1", label: "Почасовой — Алексей" },
                { login: "driver_hourly2", password: "driver1", label: "Почасовой — Дмитрий" },
                { login: "driver_trip", password: "driver2", label: "Рейсовый — Сергей" },
                { login: "driver_trip2", password: "driver2", label: "Рейсовый — Нурлан" },
              ].map((acc) => (
                <button
                  key={acc.login}
                  type="button"
                  onClick={() => {
                    const form = document.getElementById("login-form") as HTMLFormElement;
                    (form.elements.namedItem("login") as HTMLInputElement).value = acc.login;
                    (form.elements.namedItem("password") as HTMLInputElement).value = acc.password;
                    setError("");
                  }}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-left hover:border-blue-500/30 hover:bg-blue-500/5 transition-all"
                >
                  <span className="text-zinc-300 font-medium">{acc.label}</span>
                  <span className="text-zinc-500 ml-2">
                    {acc.login} / {acc.password}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
