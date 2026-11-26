"use client";

import { Building, FileWarning, House, Settings, Users } from "lucide-react";
import { type NavSection, SidebarNav } from "@/components/layout/app-shell/sidebar-nav";
import { TENANT_ROUTES } from "../content/tenant-routes";

const HOME: NavSection = {
  items: [{ href: TENANT_ROUTES.home, label: "Inicio", icon: House, exact: true }],
};

/** Secciones del MVP: procesos sancionatorios por inasistencia a la asamblea y su base de datos. */
const ADMINISTRATION: readonly NavSection[] = [
  {
    title: "Asamblea",
    items: [
      { href: TENANT_ROUTES.sanctions, label: "Procesos sancionatorios", icon: FileWarning },
    ],
  },
  {
    title: "Copropiedad",
    items: [
      { href: TENANT_ROUTES.properties, label: "Inmuebles", icon: Building },
      { href: TENANT_ROUTES.census, label: "Censo", icon: Users },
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
