"use client";

import { Building2, LayoutDashboard, Library, ShieldCheck } from "lucide-react";
import { type NavSection, SidebarNav } from "../app-shell/sidebar-nav";

const ADMIN_NAV_SECTIONS: readonly NavSection[] = [
  {
    items: [
      { href: "/admin/dashboard", label: "Resumen", icon: LayoutDashboard },
      { href: "/admin/clients", label: "Clientes", icon: Building2 },
      { href: "/admin/contexto", label: "Contexto ZEWA", icon: Library },
      { href: "/admin/roles", label: "Roles y capacidades", icon: ShieldCheck },
    ],
  },
];

export function AdminNavigation() {
  return <SidebarNav sections={ADMIN_NAV_SECTIONS} />;
}
