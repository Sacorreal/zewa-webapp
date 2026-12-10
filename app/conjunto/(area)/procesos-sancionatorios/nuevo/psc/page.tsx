import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PscIncidentForm } from "@/domains/psc-flow/components/psc-incident-form";
import { PscRequirementsNotice } from "@/domains/psc-flow/components/psc-requirements-notice";
import { getPscRequirements } from "@/domains/psc-flow/services/psc-cases.actions";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Nuevo proceso de convivencia" };

export default function NewPscPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Convivencia (PSC)"
        description="Registra el hecho con modo, tiempo y lugar. Después cargarás las pruebas en la ficha del proceso, que queda en estado Registro mientras lo completas."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <NewPscContent />
      </Suspense>
    </>
  );
}

async function NewPscContent() {
  await requireTenantCapability(CAPABILITY.SanctionsPscOpen);
  const requirements = await getPscRequirements();
  return (
    <div className="flex flex-col gap-6">
      <PscRequirementsNotice requirements={requirements} />
      {requirements.ready && <PscIncidentForm mode="create" cancelHref={TENANT_ROUTES.newSanction} />}
    </div>
  );
}
