import { isTenantAdministrator, requireTenantSession } from "@/lib/auth/tenant-session.server";
import { TenantNavigation } from "./tenant-navigation";

/** Navegación según el rol en el conjunto. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function TenantSessionNavigation() {
  const { tenant } = await requireTenantSession();
  return <TenantNavigation administrator={isTenantAdministrator(tenant)} />;
}
