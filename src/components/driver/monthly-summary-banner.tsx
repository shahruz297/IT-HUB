import Link from "next/link";
import { formatCurrency, formatMonth } from "@/lib/utils";
import { Wallet, ChevronRight } from "lucide-react";

interface MonthlySummaryBannerProps {
  totalEarned: number;
  remaining: number;
  monthLabel: string;
}

export function MonthlySummaryBanner({
  totalEarned,
  remaining,
  monthLabel,
}: MonthlySummaryBannerProps) {
  return (
    <Link
      href="/driver/earnings"
      className="block mb-6 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-blue-600/5 p-5 hover:border-blue-500/40 transition-all group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20">
            <Wallet className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 capitalize">{monthLabel}</p>
            <p className="text-2xl font-bold text-yellow-400 mt-0.5">
              {formatCurrency(totalEarned)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Остаток к выплате: {formatCurrency(remaining)}
            </p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-zinc-500 group-hover:text-blue-400 transition-colors" />
      </div>
    </Link>
  );
}
