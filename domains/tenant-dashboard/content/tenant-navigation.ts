import { FileWarning, Handshake, Hash, House, Landmark, Settings, ShieldCheck, UsersRound } from "lucide-react";
import type { NavItem, NavSection } from "@/components/layout/app-shell/sidebar-nav";
import { CAPABILITY, type CapabilityKey, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { TENANT_ROUTES } from "./tenant-routes";

/** Ítem del menú con las capacidades que lo muestran (basta una; sin ellas, siempre visible). */
interface GuardedNavItem extends NavItem {
  requires?: readonly CapabilityKey[];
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

const toNavItem = ({ href, label, icon, exact }: GuardedNavItem): NavItem => ({ href, label, icon, exact });

/** Menú visible con las capacidades dadas: quita ítems y secciones vacías. */
export function tenantNavFor(capabilities: readonly string[]): NavSection[] {
  return TENANT_NAV.map(({ title, items }) => ({
    title,
    items: items
      .filter(({ requires }) => !requires || hasCapability(capabilities, ...requires))
      .map(toNavItem),
  })).filter(({ items }) => items.length > 0);
}
