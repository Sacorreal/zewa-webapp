"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { ADMIN_AUTHORIZATION_ROUTES } from "../content/authorization-catalog.content";

const TABS: readonly NavItem[] = [
  { href: ADMIN_AUTHORIZATION_ROUTES.roles, label: "Roles", icon: ShieldCheck },
  { href: ADMIN_AUTHORIZATION_ROUTES.capabilities, label: "Capacidades", icon: KeyRound },
];

export function AuthorizationCatalogTabs() {
  return <RouteTabs tabs={TABS} label="Secciones del catálogo de permisos" />;
}
