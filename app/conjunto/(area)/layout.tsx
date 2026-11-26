import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell/app-shell";
import {
  TenantUserMenu,
  TenantUserMenuSkeleton,
} from "@/domains/tenant-auth/components/tenant-user-menu";
import { LawBadge } from "@/domains/tenant-dashboard/components/law-badge";
import { TenantNavigation } from "@/domains/tenant-dashboard/components/tenant-navigation";
import { TenantSessionNavigation } from "@/domains/tenant-dashboard/components/tenant-session-navigation";
import {
  TenantSidebarCard,
  TenantSidebarCardSkeleton,
} from "@/domains/tenant-dashboard/components/tenant-sidebar-card";

/**
 * Marco de la zona del conjunto (requiere sesión de alcance `tenant`). La
 * sesión se lee dentro de `<Suspense>` (Cache Components): el marco se
 * prerenderiza y cada página verifica la sesión en su propia carga.
 */
export default function TenantWorkspaceLayout({ children }: LayoutProps<"/conjunto">) {
  return (
    <AppShell
      brandBadge={<LawBadge />}
      sidebarHeader={
        <Suspense fallback={<TenantSidebarCardSkeleton />}>
          <TenantSidebarCard />
        </Suspense>
      }
      navigation={
        <Suspense fallback={<TenantNavigation administrator={false} />}>
          <TenantSessionNavigation />
        </Suspense>
      }
      footerLabel="Administración del conjunto"
      storageKey="zewa:tenant-sidebar-collapsed"
      userMenu={
        <Suspense fallback={<TenantUserMenuSkeleton />}>
          <TenantUserMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
