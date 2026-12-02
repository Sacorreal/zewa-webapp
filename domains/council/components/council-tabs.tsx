"use client";

import { History, UsersRound } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

const COUNCIL_TABS: readonly NavItem[] = [
  { href: TENANT_ROUTES.council, label: "Consejo vigente", icon: UsersRound, exact: true },
  { href: TENANT_ROUTES.councilHistory, label: "Historial", icon: History },
];

export function CouncilTabs() {
  return <RouteTabs tabs={COUNCIL_TABS} label="Secciones del consejo" />;
}
