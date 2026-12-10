import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PscIncidentForm } from "@/domains/psc-flow/components/psc-incident-form";
import { getPscCase } from "@/domains/psc-flow/services/psc-cases.actions";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Editar el hecho" };

/** Edición del hecho de un proceso de convivencia mientras está en REGISTRO. */
export default function EditPscCasePage({ params }: PageProps<"/conjunto/procesos-sancionatorios/[id]/editar">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <EditPscCaseContent params={params} />
    </Suspense>
  );
}

async function EditPscCaseContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireTenantCapability(CAPABILITY.SanctionsPscOpen);
  const sanctionCase = await getPscCase(id);
  if (!sanctionCase) notFound();
  if (!sanctionCase.editable) redirect(sanctionRoute(id));
  return (
    <>
      <PageHeader
        eyebrow="Proceso de convivencia"
        title={`Editar ${sanctionCase.process.code}`}
        description="Los cambios quedan registrados en la auditoría del proceso."
      />
      <PscIncidentForm mode="edit" sanctionCase={sanctionCase} cancelHref={sanctionRoute(id)} />
    </>
  );
}
