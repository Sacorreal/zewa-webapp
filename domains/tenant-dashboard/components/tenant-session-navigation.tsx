import { requireTenantSession } from "@/lib/auth/tenant-session.server";
import { TenantNavigation } from "./tenant-navigation";

/** Navegación según las capacidades en el conjunto. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function TenantSessionNavigation() {
  const { tenant } = await requireTenantSession();
  return <TenantNavigation capabilities={tenant.capabilities} />;
}
