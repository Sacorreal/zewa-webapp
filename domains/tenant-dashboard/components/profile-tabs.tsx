"use client";

import { Building, FileText, Info, Users } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "../content/tenant-routes";

const PROFILE_TABS: readonly NavItem[] = [
  { href: TENANT_ROUTES.profile, label: "Datos generales", icon: Info, exact: true },
  { href: TENANT_ROUTES.properties, label: "Inmuebles", icon: Building },
  { href: TENANT_ROUTES.census, label: "Censo", icon: Users },
  { href: TENANT_ROUTES.documents, label: "Contexto IA", icon: FileText },
];

/** Pestañas del perfil del conjunto. */
export function ProfileTabs() {
  return <RouteTabs tabs={PROFILE_TABS} label="Secciones del perfil" />;
}
