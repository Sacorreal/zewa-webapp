import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";
import { roleLabel } from "../content/roles";
import { logout } from "../services/tenant-auth.actions";

/** Usuario, sus roles en el conjunto y cierre de sesión. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function TenantUserMenu() {
  const { user, tenant } = await requireTenantSession();

  return (
    <div className="flex items-center gap-3">
      <div className="hidden min-w-0 flex-col items-end sm:flex">
        <span className="max-w-56 truncate text-sm font-medium text-navy">{user.email}</span>
        <span className="text-xs uppercase tracking-wide text-ink-soft">
          {tenant.roles.map(roleLabel).join(" · ")}
        </span>
      </div>
      <form action={logout}>
        <Button type="submit" variant="outline" size="sm">
          <LogOut data-icon="inline-start" aria-hidden="true" />
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}

export function TenantUserMenuSkeleton() {
  return <Skeleton className="h-8 w-48" />;
}
