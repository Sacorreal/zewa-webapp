import { ArrowRight, Building, FileWarning, Settings, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { StatCardsSkeleton } from "@/components/shared/stat-cards";
import { PropertiesSummaryCards } from "@/domains/properties/components/properties-summary-cards";
import { isTenantAdministrator, requireTenantSession } from "@/lib/auth/tenant-session.server";
import { TENANT_ROUTES } from "../content/tenant-routes";

interface Shortcut {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const SHORTCUTS: readonly Shortcut[] = [
  {
    href: TENANT_ROUTES.properties,
    title: "Inmuebles",
    description: "Registra torres, apartamentos y coeficientes, o cárgalos desde un CSV.",
    icon: Building,
  },
  {
    href: TENANT_ROUTES.census,
    title: "Censo",
    description: "Propietarios y arrendatarios de cada inmueble, con carga masiva.",
    icon: Users,
  },
  {
    href: TENANT_ROUTES.sanctions,
    title: "Procesos sancionatorios",
    description: "Inasistencia a la asamblea. Próximamente.",
    icon: FileWarning,
  },
  {
    href: TENANT_ROUTES.profile,
    title: "Perfil del conjunto",
    description: "Nombre, logo y datos de contacto de la copropiedad.",
    icon: Settings,
  },
];

/** Resumen y accesos del administrador en el inicio. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function AdministratorOverview() {
  const { tenant } = await requireTenantSession();
  if (!isTenantAdministrator(tenant)) return null;

  return (
    <>
      <Suspense fallback={<StatCardsSkeleton />}>
        <PropertiesSummaryCards />
      </Suspense>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SHORTCUTS.map(({ href, title, description, icon: Icon }) => (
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
