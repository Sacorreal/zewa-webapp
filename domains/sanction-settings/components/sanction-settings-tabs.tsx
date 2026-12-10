"use client";

import { Settings2, Table2 } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import {
  type CapabilityKey,
  hasCapability,
  SANCTION_SETTINGS_CAPABILITIES,
  VIEW_OR_MANAGE,
} from "@/lib/auth/capabilities";

const SETTINGS_TABS: readonly (NavItem & { requires: readonly CapabilityKey[] })[] = [
  {
    href: TENANT_ROUTES.sanctionNumbering,
    label: "General",
    icon: Settings2,
    exact: true,
    requires: SANCTION_SETTINGS_CAPABILITIES,
  },
  { href: TENANT_ROUTES.fineSchedule, label: "Tabla de tasación", icon: Table2, requires: VIEW_OR_MANAGE.fineSchedule },
];

/** Pestañas de la configuración sancionatoria, según las capacidades de la persona. */
export function SanctionSettingsTabs({ capabilities }: { capabilities: readonly string[] }) {
  const tabs = SETTINGS_TABS.filter(({ requires }) => hasCapability(capabilities, ...requires)).map(
    ({ href, label, icon, exact }) => ({ href, label, icon, exact }),
  );
  return <RouteTabs tabs={tabs} label="Secciones de la configuración" />;
}
