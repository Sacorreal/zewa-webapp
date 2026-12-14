import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { CouncilMinutesNumberingCard } from "@/domains/council-sessions/components/council-minutes-numbering-card";
import { CouncilMinutesNumberingForm } from "@/domains/council-sessions/components/council-minutes-numbering-form";
import { getCouncilMinutesNumbering } from "@/domains/council-sessions/services/council-sessions.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Configuración de las sesiones del consejo" };

export default function CouncilSessionsSettingsPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CouncilSessionsSettings />
    </Suspense>
  );
}

/** El Consejo configura el consecutivo; el administrador solo lo consulta. */
async function CouncilSessionsSettings() {
  const [{ tenant }, numbering] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.councilSessions),
    getCouncilMinutesNumbering(),
  ]);
  const canManage = hasCapability(tenant.capabilities, CAPABILITY.CouncilSessionsManage);
  return (
    <section className="flex flex-col gap-4">
      <SectionHeader
        title="Numeración de las actas"
        description="Define desde qué número inicia el consecutivo de las actas del año en curso. Solo los miembros del consejo pueden cambiarlo."
      />
      <div className="max-w-2xl">
        {canManage ? (
          <CouncilMinutesNumberingForm numbering={numbering} />
        ) : (
          <CouncilMinutesNumberingCard numbering={numbering} />
        )}
      </div>
    </section>
  );
}
