"use client";

import { FileSignature, Users } from "lucide-react";
import type { NavItem } from "@/components/layout/app-shell/sidebar-nav";
import { RouteTabs } from "@/components/layout/route-tabs";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";

const TABS: readonly NavItem[] = [
  { href: TENANT_ROUTES.members, label: "Personas", icon: Users },
  { href: TENANT_ROUTES.proxyAuthorizations, label: "Apoderados", icon: FileSignature },
];

export function MembersTabs() {
  return <RouteTabs tabs={TABS} label="Secciones de roles y responsabilidades" />;
}
