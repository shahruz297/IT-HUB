import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateDestinationForm } from "./create-destination-form";
import { MapPin } from "lucide-react";

export default async function DestinationsPage() {
  await requireRole("ADMIN");
  const destinations = await prisma.destinationPoint.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Точки доставки (Б)</h1>
          <p className="text-zinc-400 mt-1">
            Куда водители доставляют материал. Водитель может выбрать из списка или ввести вручную
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Добавить точку Б</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateDestinationForm />
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Точки доставки ({destinations.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {destinations.length === 0 ? (
                  <p className="text-zinc-500 text-sm text-center py-8">
                    Точки доставки не добавлены
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {destinations.map((dest) => (
                      <div
                        key={dest.id}
                        className="rounded-xl border border-white/10 bg-white/[0.02] p-4 hover:border-yellow-500/20 transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                          <span className="text-sm font-medium text-white">{dest.name}</span>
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
