import { toTitleCase } from "@/lib/format";
import { TenantLogo } from "@/components/shared/tenant-logo";
import { Skeleton } from "@/components/ui/skeleton";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";

/** Copropiedad activa en la barra lateral. Lee la sesión: debe ir dentro de `<Suspense>`. */
export async function TenantSidebarCard() {
  const { tenant } = await requireTenantSession();

  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
      <TenantLogo name={tenant.name} logoUrl={tenant.logoUrl} className="size-9" />
      <div className="flex min-w-0 flex-col">
        <span className="text-[0.625rem] font-bold uppercase tracking-wider text-mist">
          Copropiedad activa
        </span>
        <span className="truncate text-sm font-semibold text-white">{toTitleCase(tenant.name)}</span>
        <span className="truncate text-xs tabular-nums text-mist">NIT {tenant.taxId}</span>
      </div>
    </div>
  );
}

export function TenantSidebarCardSkeleton() {
  return <Skeleton className="h-16 w-full bg-white/10" />;
}
