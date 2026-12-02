import { ArrowRight, FileWarning, Settings, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { StatCardsSkeleton } from "@/components/shared/stat-cards";
import { PropertiesSummaryCards } from "@/domains/properties/components/properties-summary-cards";
import { type CapabilityKey, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";
import { TENANT_ROUTES } from "../content/tenant-routes";

interface Shortcut {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  requires: readonly CapabilityKey[];
}

const SHORTCUTS: readonly Shortcut[] = [
  {
    href: TENANT_ROUTES.sanctions,
    title: "Procesos sancionatorios",
    description: "Procesos de convivencia (PSC) y de incumplimiento de la participación en asamblea (IPA).",
    icon: FileWarning,
    requires: VIEW_OR_MANAGE.sanctions,
  },
  {
    href: TENANT_ROUTES.profile,
    title: "Perfil del conjunto",
    description: "Datos generales, inmuebles y censo de la copropiedad.",
    icon: Settings,
    requires: VIEW_OR_MANAGE.profile,
  },
];

/** Resumen y accesos según las capacidades, en el inicio. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function AdministratorOverview() {
  const { tenant } = await requireTenantSession();
  const shortcuts = SHORTCUTS.filter(({ requires }) => hasCapability(tenant.capabilities, ...requires));
  const showSummary = hasCapability(tenant.capabilities, ...VIEW_OR_MANAGE.properties);
  if (!showSummary && shortcuts.length === 0) return null;

  return (
    <>
      {showSummary && (
        <Suspense fallback={<StatCardsSkeleton />}>
          <PropertiesSummaryCards />
        </Suspense>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map(({ href, title, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex h-full flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card transition-colors hover:border-petrol"
            >
              <Icon className="size-5 text-petrol" aria-hidden="true" />
              <span className="flex items-center justify-between gap-2 font-semibold text-navy">
                {title}
                <ArrowRight
                  className="size-4 text-ink-soft transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm text-ink-soft">{description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
