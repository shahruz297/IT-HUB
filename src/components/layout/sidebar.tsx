"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Package,
  Route,
  MapPin,
  Truck,
  FileText,
  BarChart3,
  Wallet,
  LogOut,
  HardHat,
  History,
  Camera,
  MoreHorizontal,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/lib/actions";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const adminNav: NavItem[] = [
  { href: "/admin", label: "Панель управления", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/admin/users", label: "Сотрудники", icon: <Users className="h-5 w-5" /> },
  { href: "/admin/materials", label: "Материалы", icon: <Package className="h-5 w-5" /> },
  
  { href: "/reports", label: "Отчёты", icon: <FileText className="h-5 w-5" /> },
  { href: "/analytics", label: "Аналитика", icon: <BarChart3 className="h-5 w-5" /> },
  { href: "/salary", label: "Зарплата", icon: <Wallet className="h-5 w-5" /> },
];

const moreNav: NavItem[] = [
  { href: "/admin/routes", label: "Точки загрузки (А)", icon: <Route className="h-4 w-4" /> },
  { href: "/admin/destinations", label: "Точки доставки (Б)", icon: <MapPin className="h-4 w-4" /> },
  { href: "/admin/attendance", label: "Контроль смен", icon: <Camera className="h-5 w-5" /> },
];

const driverNav: NavItem[] = [
  { href: "/driver", label: "Моя смена", icon: <Truck className="h-5 w-5" /> },
  { href: "/driver/earnings", label: "Мой заработок", icon: <Wallet className="h-5 w-5" /> },
  { href: "/driver/history", label: "История", icon: <History className="h-5 w-5" /> },
];

interface SidebarProps {
  userName: string;
  userRole: string;
}

export function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = userRole === "ADMIN";
  const nav = isAdmin ? adminNav : driverNav;

  const [isOpen, setIsOpen] = useState(false);

  const moreIsActive = moreNav.some(
    (item) => pathname === item.href || pathname.startsWith(item.href)
  );
  const [moreOpen, setMoreOpen] = useState(moreIsActive);

  useEffect(() => {
    if (moreIsActive) setMoreOpen(true);
  }, [moreIsActive]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  function isNavActive(href: string) {
    if (href === "/admin" || href === "/driver") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(href);
  }

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0a0a0b]/80 border-b border-white/10 flex items-center justify-between px-4 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700">
            <HardHat className="h-4.5 w-4.5 text-yellow-300" />
          </div>
          <div>
            <h1 className="text-xs font-bold text-white tracking-wide">IT-Hub</h1>
            <p className="text-[10px] text-zinc-500">Управление логистикой</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
        >
          {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
        />
      )}

      {/* Sidebar drawer */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/10 bg-[#0a0a0b]/90 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700">
              <HardHat className="h-5 w-5 text-yellow-300" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-wide">IT-Hub</h1>
              <p className="text-xs text-zinc-500">Управление логистикой</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isNavActive(item.href)
                  ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}

          {isAdmin && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setMoreOpen((open) => !open)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  moreIsActive
                    ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                <span className="flex items-center gap-3">
                  <MoreHorizontal className="h-5 w-5" />
                  Ещё
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    moreOpen && "rotate-180"
                  )}
                />
              </button>

              {moreOpen && (
                <div className="mt-1 ml-3 pl-3 border-l border-white/10 space-y-1">
                  {moreNav.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200",
                        isNavActive(item.href)
                          ? "bg-blue-500/10 text-blue-400"
                          : "text-zinc-500 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-zinc-500 truncate">
              {userRole === "ADMIN"
                ? "Администратор"
                : userRole === "HOURLY"
                  ? "Почасовой водитель"
                  : "Рейсовый водитель"}
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="h-4 w-4" />
              Выйти
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
