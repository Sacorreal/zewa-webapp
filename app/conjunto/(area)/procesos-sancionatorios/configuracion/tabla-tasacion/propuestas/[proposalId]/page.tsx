import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { BackToSchedule } from "@/domains/fine-schedules/components/back-to-schedule";
import { FineProposalReview } from "@/domains/fine-schedules/components/fine-proposal-review";
import { getFineProposal } from "@/domains/fine-schedules/services/fine-schedules.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Propuesta de tabla de tasación" };

export default function FineProposalPage({
  params,
}: PageProps<"/conjunto/procesos-sancionatorios/configuracion/tabla-tasacion/propuestas/[proposalId]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <FineProposalContent params={params} />
    </Suspense>
  );
}

async function FineProposalContent({ params }: { params: Promise<{ proposalId: string }> }) {
  const { proposalId } = await params;
  const [{ tenant }, proposal] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.fineSchedule),
    getFineProposal(proposalId),
  ]);
  if (!proposal) notFound();
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        leading={<BackToSchedule assemblyId={proposal.assemblyId} />}
        title={proposal.assemblyId ? "Propuesta para la tabla de la asamblea" : "Propuesta para la tabla del conjunto"}
        description="Es una propuesta: solo se usa para tasar cuando confirmas una versión."
      />
      <FineProposalReview
        initial={proposal}
        canManage={hasCapability(tenant.capabilities, CAPABILITY.FineScheduleManage)}
      />
    </div>
  );
}
