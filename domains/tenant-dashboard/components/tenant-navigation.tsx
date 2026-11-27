"use client";

import { FileWarning, House, Landmark, Settings } from "lucide-react";
import { type NavSection, SidebarNav } from "@/components/layout/app-shell/sidebar-nav";
import { TENANT_ROUTES } from "../content/tenant-routes";

const HOME: NavSection = {
  items: [{ href: TENANT_ROUTES.home, label: "Inicio", icon: House, exact: true }],
};

/**
 * Secciones del MVP. Inmuebles y censo son pestañas del perfil del conjunto
 * (datos que cambian poco), no opciones del menú principal.
 */
const ADMINISTRATION: readonly NavSection[] = [
  {
    title: "Asambleas",
    items: [{ href: TENANT_ROUTES.assemblies, label: "Asambleas generales", icon: Landmark }],
  },
  {
    title: "Procesos sancionatorios",
    items: [
      { href: TENANT_ROUTES.sanctions, label: "Inasistencia a asamblea", icon: FileWarning },
    ],
  },
  {
    title: "Configuración",
    items: [{ href: TENANT_ROUTES.profile, label: "Perfil del conjunto", icon: Settings }],
  },
];

/** La navegación es una ayuda: cada página y zewa-api validan el rol. */
export function TenantNavigation({ administrator }: { administrator: boolean }) {
  return <SidebarNav sections={administrator ? [HOME, ...ADMINISTRATION] : [HOME]} />;
}
