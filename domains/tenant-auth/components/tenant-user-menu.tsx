import { ArrowLeftRight, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";
import { roleLabel } from "../content/roles";
import { TENANT_SELECTION_PATH } from "@/lib/auth/session-tokens";
import { listSelectableTenants, logout } from "../services/tenant-auth.actions";

/** Usuario, sus roles en el conjunto, «Mi perfil», cambio de conjunto (si tiene varios) y cierre de sesión. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function TenantUserMenu() {
  const [{ user, tenant }, selectable] = await Promise.all([requireTenantSession(), listSelectableTenants()]);
  const canSwitch = selectable.some(({ id }) => id !== tenant.id);

  return (
    <div className="flex items-center gap-3">
      <div className="hidden min-w-0 flex-col items-end sm:flex">
        <span className="max-w-56 truncate text-sm font-medium text-navy">{user.email}</span>
        <span className="text-xs uppercase tracking-wide text-ink-soft">
          {tenant.roles.map(roleLabel).join(" · ")}
        </span>
      </div>
      <Link href={TENANT_ROUTES.myProfile} className={buttonVariants({ variant: "ghost", size: "sm" })}>
        <UserRound data-icon="inline-start" aria-hidden="true" />
        Mi perfil
      </Link>
      {canSwitch && (
        <Link href={TENANT_SELECTION_PATH} className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftRight data-icon="inline-start" aria-hidden="true" />
          Cambiar de conjunto
        </Link>
      )}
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
