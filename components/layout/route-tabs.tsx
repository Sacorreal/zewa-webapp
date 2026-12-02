"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { activeHref, type NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { cn } from "@/lib/utils";

interface RouteTabsProps {
  tabs: readonly NavItem[];
  /** Nombre accesible de la navegación. */
  label: string;
}

/** Pestañas que son rutas. Lee la ruta actual (dato de runtime) dentro de `<Suspense>`. */
export function RouteTabs(props: RouteTabsProps) {
  return (
    <Suspense fallback={<TabLinks {...props} pathname={null} />}>
      <CurrentTabs {...props} />
    </Suspense>
  );
}

function CurrentTabs(props: RouteTabsProps) {
  return <TabLinks {...props} pathname={usePathname()} />;
}

function TabLinks({ tabs, label, pathname }: RouteTabsProps & { pathname: string | null }) {
  const current = activeHref(pathname, tabs);
  return (
    <nav aria-label={label} className="-mb-px flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((tab) => {
        const active = tab.href === current;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              active
                ? "border-petrol text-navy"
                : "border-transparent text-ink-soft hover:text-navy",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
