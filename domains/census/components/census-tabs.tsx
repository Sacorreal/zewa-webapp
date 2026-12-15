"use client";

import { Car, PawPrint, Users } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

const CENSUS_TABS: readonly NavItem[] = [
  { href: TENANT_ROUTES.census, label: "Personas", icon: Users, exact: true },
  { href: TENANT_ROUTES.censusVehicles, label: "Vehículos", icon: Car },
  { href: TENANT_ROUTES.censusPets, label: "Mascotas", icon: PawPrint },
];

/** Listados del censo: personas, vehículos y mascotas de todas las unidades. */
export function CensusTabs() {
  return <RouteTabs tabs={CENSUS_TABS} label="Listados del censo" />;
}
