import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PscCaseDetail } from "@/domains/psc-flow/components/psc-case-detail";
import { getPscCase } from "@/domains/psc-flow/services/psc-cases.actions";
import { SanctionCaseDetail } from "@/domains/sanction-cases/components/sanction-case-detail";
import { getSanctionCase } from "@/domains/sanction-cases/services/sanction-cases.actions";
import { SanctionProcessDetail } from "@/domains/sanction-processes/components/sanction-process-detail";
import { getSanctionProcess } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Expediente sancionatorio" };

export default function SanctionProcessPage({
  params,
}: PageProps<"/conjunto/procesos-sancionatorios/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <SanctionProcessContent params={params} />
    </Suspense>
  );
}

async function SanctionProcessContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { tenant } = await requireTenantCapability(
    ...VIEW_OR_MANAGE.sanctions,
    CAPABILITY.SanctionsPscOpen,
    CAPABILITY.FineClassificationConfirm,
    CAPABILITY.FineAssessmentConfirm,
    CAPABILITY.FinesView,
    CAPABILITY.SanctionConciliationRecord,
  );
  const sanctionCase = await getSanctionCase(id);
  if (sanctionCase) return <SanctionCaseDetail sanctionCase={sanctionCase} capabilities={tenant.capabilities} />;
  const process = await getSanctionProcess(id);
  if (!process) notFound();
  // Convivencia antes de la citación: la ficha del hecho, aún sin expediente del motor.
  const pscCase = process.type === "PSC" ? await getPscCase(id) : null;
  if (pscCase) {
    return (
      <PscCaseDetail
        sanctionCase={pscCase}
        canManage={hasCapability(tenant.capabilities, CAPABILITY.SanctionsPscOpen)}
        classification={{
          canRequest: hasCapability(tenant.capabilities, CAPABILITY.FineClassificationManage),
          canConfirm: hasCapability(tenant.capabilities, CAPABILITY.FineClassificationConfirm),
        }}
        canFixAssessment={hasCapability(tenant.capabilities, CAPABILITY.FineAssessmentConfirm)}
        canViewSummons={hasCapability(
          tenant.capabilities,
          ...VIEW_OR_MANAGE.sanctions,
          CAPABILITY.SanctionsPscOpen,
          CAPABILITY.FinesView,
          CAPABILITY.FineAssessmentConfirm,
        )}
        canRecordConciliation={hasCapability(tenant.capabilities, CAPABILITY.SanctionConciliationRecord)}
      />
    );
  }
  // Procesos sin flujo (creados antes del expediente): solo sus datos generales.
  return <SanctionProcessDetail process={process} scheme={tenant.locationScheme} />;
}
