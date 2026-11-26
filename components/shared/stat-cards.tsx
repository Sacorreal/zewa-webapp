import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface StatCard {
  key: string;
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Fondo y color del ícono. */
  iconClass: string;
  hint?: string;
}

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

/** Indicadores de un tablero. */
export function StatCards({ items }: { items: readonly StatCard[] }) {
  return (
    <ul className={GRID_CLASS}>
      {items.map(({ key, label, value, icon: Icon, iconClass, hint }) => (
        <li
          key={key}
          className="flex items-center gap-4 rounded-card border border-line bg-white p-5 shadow-card"
        >
          <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="font-heading text-2xl font-bold text-navy tabular-nums">{value}</span>
            <span className="text-sm text-ink-soft">{label}</span>
            {hint && <span className="text-xs text-warning-ink">{hint}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={GRID_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-[86px] rounded-card" />
      ))}
    </div>
  );
}
