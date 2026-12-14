import { FileWarning, Handshake, Hash, House, Landmark, Settings, ShieldCheck, UsersRound } from "lucide-react";
import type { NavItem, NavSection } from "@/components/layout/app-shell/sidebar-nav";
import { CAPABILITY, type CapabilityKey, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { TENANT_ROUTES } from "./tenant-routes";

/** Destino alterno del ítem para quien no tiene las capacidades del principal pero sí estas. */
interface NavFallback {
  href: string;
  requires: readonly CapabilityKey[];
}

/** Ítem del menú con las capacidades que lo muestran (basta una; sin ellas, siempre visible). */
interface GuardedNavItem extends NavItem {
  requires?: readonly CapabilityKey[];
  fallback?: NavFallback;
}

interface GuardedNavSection {
  title?: string;
  items: readonly GuardedNavItem[];
}

/**
 * Secciones del conjunto. Inmuebles, censo y documentos son pestañas del perfil
 * (datos que cambian poco), no opciones del menú principal.
 */
const TENANT_NAV: readonly GuardedNavSection[] = [
  { items: [{ href: TENANT_ROUTES.home, label: "Inicio", icon: House, exact: true }] },
  {
    title: "Asambleas",
    items: [
      {
        href: TENANT_ROUTES.assemblies,
        label: "Asambleas generales",
        icon: Landmark,
        requires: VIEW_OR_MANAGE.assemblies,
      },
    ],
  },
  {
    title: "Gobierno",
    items: [
      {
        href: TENANT_ROUTES.council,
        label: "Consejo de administración",
        icon: UsersRound,
        requires: VIEW_OR_MANAGE.council,
        // El consejero sin acceso a los nombramientos entra directo a sus sesiones.
        fallback: { href: TENANT_ROUTES.councilSessions, requires: VIEW_OR_MANAGE.councilSessions },
      },
      {
        href: TENANT_ROUTES.members,
        label: "Roles y responsabilidades",
        icon: ShieldCheck,
        requires: [...VIEW_OR_MANAGE.members, CAPABILITY.ProxyAuthorizationsManage],
      },
    ],
  },
  {
    title: "Procesos sancionatorios",
    items: [
      { href: TENANT_ROUTES.sanctions, label: "Procesos", icon: FileWarning, requires: VIEW_OR_MANAGE.sanctions },
      {
        href: TENANT_ROUTES.conciliations,
        label: "Conciliaciones",
        icon: Handshake,
        requires: [CAPABILITY.SanctionConciliationRecord],
      },
      {
        href: TENANT_ROUTES.sanctionNumbering,
        label: "Configuración",
        icon: Hash,
        requires: [
          CAPABILITY.SanctionNumberingManage,
          CAPABILITY.SanctionSettingsManage,
          ...VIEW_OR_MANAGE.fineSchedule,
        ],
      },
    ],
  },
  {
    title: "Configuración",
    items: [
      {
        href: TENANT_ROUTES.profile,
        label: "Perfil del conjunto",
        icon: Settings,
        requires: VIEW_OR_MANAGE.profile,
      },
    ],
  },
];

const allowed = (capabilities: readonly string[], requires?: readonly CapabilityKey[]) =>
  !requires || hasCapability(capabilities, ...requires);

/** El ítem tal como lo ve la persona: su destino principal, el alterno o ninguno. */
function visibleItem(capabilities: readonly string[], item: GuardedNavItem): NavItem | null {
  const { label, icon, exact, requires, fallback } = item;
  if (allowed(capabilities, requires)) return { href: item.href, label, icon, exact };
  if (fallback && allowed(capabilities, fallback.requires)) return { href: fallback.href, label, icon };
  return null;
}

/** Menú visible con las capacidades dadas: quita ítems y secciones vacías. */
export function tenantNavFor(capabilities: readonly string[]): NavSection[] {
  return TENANT_NAV.map(({ title, items }) => ({
    title,
    items: items
      .map((item) => visibleItem(capabilities, item))
      .filter((item): item is NavItem => item !== null),
  })).filter(({ items }) => items.length > 0);
}
