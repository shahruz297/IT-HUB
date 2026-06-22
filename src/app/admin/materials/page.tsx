import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { CreateMaterialForm } from "./create-material-form";

export default async function MaterialsPage() {
  await requireRole("ADMIN");
  const materials = await prisma.materialType.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <AppLayout>
      <div className="animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Материалы</h1>
          <p className="text-zinc-400 mt-1">Типы грузов и тарифы за рейс</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Добавить материал</CardTitle>
              </CardHeader>
              <CardContent>
                <CreateMaterialForm />
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Тарифы ({materials.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {materials.map((material) => (
                    <div
                      key={material.id}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-5 hover:border-blue-500/20 transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{material.name}</h3>
                          <p className="text-2xl font-bold text-yellow-400 mt-2">
                            {formatCurrency(material.pricePerTrip)}
                            <span className="text-sm text-zinc-500 font-normal ml-1">/ рейс</span>
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs ${
                            material.active
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-zinc-500/10 text-zinc-400"
                          }`}
                        >
                          {material.active ? "Активен" : "Неактивен"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
