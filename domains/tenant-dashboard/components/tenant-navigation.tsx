"use client";

import { SidebarNav } from "@/components/layout/app-shell/sidebar-nav";
import { tenantNavFor } from "../content/tenant-navigation";

/** La navegación es una ayuda: cada página y zewa-api validan las capacidades. */
export function TenantNavigation({ capabilities }: { capabilities: readonly string[] }) {
  return <SidebarNav sections={tenantNavFor(capabilities)} />;
}
