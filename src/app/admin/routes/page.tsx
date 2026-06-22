import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateRouteForm } from "./create-route-form";
import { MapPin } from "lucide-react";

export default async function RoutesPage() {
  await requireRole("ADMIN");
  const [routes, materials] = await Promise.all([
    prisma.routeTemplate.findMany({
      include: { materialType: true },
      orderBy: { name: "asc" },
    }),
    prisma.materialType.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Точки загрузки (А)</h1>
          <p className="text-zinc-400 mt-1">Откуда водители забирают материал</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Добавить точку А</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateRouteForm materials={materials} />
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Точки загрузки ({routes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {routes.length === 0 ? (
                  <p className="text-zinc-500 text-sm text-center py-8">
                    Точки загрузки не добавлены
                  </p>
                ) : (
                  <div className="space-y-3">
                    {routes.map((route) => (
                      <div
                        key={route.id}
                        className="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-blue-500/20 transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-semibold text-white">{route.name}</h3>
                          <span className="inline-flex items-center rounded-lg bg-blue-500/10 px-2 py-0.5 text-xs text-blue-400">
                            {route.materialType.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <MapPin className="h-3 w-3 text-blue-400 flex-shrink-0" />
                          <span className="text-zinc-300">{route.fromPoint}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
