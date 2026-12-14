"use client";

import { CalendarDays, History, UsersRound } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { type CapabilityKey, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";

const COUNCIL_TABS: readonly (NavItem & { requires: readonly CapabilityKey[] })[] = [
  {
    href: TENANT_ROUTES.council,
    label: "Consejo vigente",
    icon: UsersRound,
    exact: true,
    requires: VIEW_OR_MANAGE.council,
  },
  { href: TENANT_ROUTES.councilHistory, label: "Historial", icon: History, requires: VIEW_OR_MANAGE.council },
  {
    href: TENANT_ROUTES.councilSessions,
    label: "Sesiones",
    icon: CalendarDays,
    requires: VIEW_OR_MANAGE.councilSessions,
  },
];

/** Pestañas del consejo según las capacidades de la persona (el consejero solo ve sus sesiones). */
export function CouncilTabs({ capabilities }: { capabilities: readonly string[] }) {
  const tabs = COUNCIL_TABS.filter(({ requires }) => hasCapability(capabilities, ...requires)).map(
    ({ href, label, icon, exact }) => ({ href, label, icon, exact }),
  );
  return <RouteTabs tabs={tabs} label="Secciones del consejo" />;
}
