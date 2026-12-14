import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { CouncilMinutesNumberingCard } from "@/domains/council-sessions/components/council-minutes-numbering-card";
import { getCouncilMinutesNumbering } from "@/domains/council-sessions/services/council-sessions.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Sesiones del consejo" };

export default function CouncilSessionsPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CouncilSessions />
    </Suspense>
  );
}

async function CouncilSessions() {
  const [{ tenant }, numbering] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.councilSessions),
    getCouncilMinutesNumbering(),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
        Pronto podrás registrar aquí las sesiones del consejo: convocatoria, carga del acta y recolección de firmas.
      </p>
      <CouncilMinutesNumberingCard
        numbering={numbering}
        canConfigure={hasCapability(tenant.capabilities, CAPABILITY.CouncilSessionsManage)}
      />
    </div>
  );
}
