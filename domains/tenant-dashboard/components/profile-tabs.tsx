"use client";

import { Building, FileText, Info, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { isNavItemActive, type NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { cn } from "@/lib/utils";
import { TENANT_ROUTES } from "../content/tenant-routes";

const PROFILE_TABS: readonly NavItem[] = [
  { href: TENANT_ROUTES.profile, label: "Datos generales", icon: Info, exact: true },
  { href: TENANT_ROUTES.properties, label: "Inmuebles", icon: Building },
  { href: TENANT_ROUTES.census, label: "Censo", icon: Users },
  { href: TENANT_ROUTES.documents, label: "Contexto IA", icon: FileText },
];

/** Pestañas del perfil del conjunto. Lee la ruta actual (dato de runtime) dentro de `<Suspense>`. */
export function ProfileTabs() {
  return (
    <Suspense fallback={<TabLinks pathname={null} />}>
      <CurrentTabs />
    </Suspense>
  );
}

function CurrentTabs() {
  return <TabLinks pathname={usePathname()} />;
}

function TabLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Secciones del perfil" className="-mb-px flex gap-1 overflow-x-auto border-b border-line">
      {PROFILE_TABS.map((tab) => {
        const active = isNavItemActive(pathname, tab);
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
