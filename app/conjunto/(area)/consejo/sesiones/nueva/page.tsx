import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { CouncilSessionForm } from "@/domains/council-sessions/components/council-session-form";
import { getConvocationRecipients } from "@/domains/council-sessions/services/council-sessions.actions";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Nueva sesión del consejo" };

export default function NewCouncilSessionPage() {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        title="Nueva sesión del consejo"
        description="Registra la sesión y decide si envías la convocatoria a los miembros del consejo."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <NewCouncilSession />
      </Suspense>
    </div>
  );
}

/** Crear sesiones es solo del Consejo. */
async function NewCouncilSession() {
  await requireTenantCapability(CAPABILITY.CouncilSessionsManage);
  const recipients = await getConvocationRecipients();
  return <CouncilSessionForm recipients={recipients} />;
}
