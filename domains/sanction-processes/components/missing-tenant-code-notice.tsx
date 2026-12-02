import { requireTenantSession } from "@/lib/auth/tenant-session.server";

/** Sin sigla (NDP) no se puede armar el identificador de los procesos. */
export async function MissingTenantCodeNotice() {
  const { tenant } = await requireTenantSession();
  if (tenant.code) return null;
  return (
    <p className="rounded-card border border-warning-soft bg-warning-soft px-4 py-3 text-sm text-warning-ink">
      El conjunto aún no tiene sigla registrada. Solicítala a ZEWA: sin ella no se pueden crear
      procesos sancionatorios, porque encabeza su identificador.
    </p>
  );
}
