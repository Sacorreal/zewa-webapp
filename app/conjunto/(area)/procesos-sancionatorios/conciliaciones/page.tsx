import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PscConciliationsTable } from "@/domains/psc-flow/components/conciliation/psc-conciliations-table";
import { getPscConciliations } from "@/domains/psc-flow/services/psc-conciliation.actions";
import { CAPABILITY, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Conciliaciones" };

export default function ConciliationsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Conciliaciones"
        description="Procesos de convivencia que pasan por la conciliación previa ante el Comité de Convivencia antes de la citación a descargos."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <ConciliationsContent />
      </Suspense>
    </>
  );
}

async function ConciliationsContent() {
  await requireTenantCapability(CAPABILITY.SanctionConciliationRecord, ...VIEW_OR_MANAGE.sanctions);
  return <PscConciliationsTable conciliations={await getPscConciliations()} />;
}
