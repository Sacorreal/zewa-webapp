import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { BackToSchedule } from "@/domains/fine-schedules/components/back-to-schedule";
import { FineScheduleEditor } from "@/domains/fine-schedules/components/fine-schedule-editor";
import { draftFromProposedRule, draftFromRule } from "@/domains/fine-schedules/content/rule-draft";
import {
  getCurrentFineSchedule,
  getFineProposal,
  getFineScheduleContext,
  getFineScheduleVersion,
} from "@/domains/fine-schedules/services/fine-schedules.actions";
import type { FineProposal } from "@/domains/fine-schedules/types/fine-schedule.types";
import type { FineRuleDraft } from "@/domains/fine-schedules/validations/fine-schedule.schema";
import { fineProposalRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Confirmar tabla de tasación" };

export default function ConfirmFineSchedulePage({
  searchParams,
}: PageProps<"/conjunto/procesos-sancionatorios/configuracion/tabla-tasacion/confirmar">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ConfirmFineScheduleContent searchParams={searchParams} />
    </Suspense>
  );
}

interface EditorSource {
  assemblyId: string | null;
  proposal: FineProposal | null;
  rules: FineRuleDraft[];
}

/** Punto de partida del borrador: una propuesta terminada, una versión confirmada o una tabla vacía. */
async function editorSource(params: Record<string, string | undefined>): Promise<EditorSource> {
  if (params.propuesta) {
    const proposal = await getFineProposal(params.propuesta);
    if (!proposal) notFound();
    if (proposal.status !== "COMPLETED" || !proposal.proposal) redirect(fineProposalRoute(proposal.id));
    return { assemblyId: proposal.assemblyId, proposal, rules: proposal.proposal.rules.map(draftFromProposedRule) };
  }
  if (params.version) {
    const version = await getFineScheduleVersion(params.version);
    if (!version) notFound();
    // Las citas de la versión solo valen sobre la propuesta de la que salieron.
    const proposal = version.proposalId ? await getFineProposal(version.proposalId) : null;
    return { assemblyId: version.assemblyId, proposal, rules: version.rules.map(draftFromRule) };
  }
  return { assemblyId: params.asamblea ?? null, proposal: null, rules: [] };
}

async function ConfirmFineScheduleContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = firstValues(await searchParams);
  await requireTenantCapability(CAPABILITY.FineScheduleManage);
  const [source, context] = await Promise.all([editorSource(params), getFineScheduleContext()]);
  if (source.assemblyId && !context.assemblies.some(({ id }) => id === source.assemblyId)) notFound();
  const current = await getCurrentFineSchedule(source.assemblyId);
  const result = source.proposal?.proposal;

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        leading={<BackToSchedule assemblyId={source.assemblyId} />}
        title={source.assemblyId ? "Nueva versión de la tabla de la asamblea" : "Nueva versión de la tabla del conjunto"}
        description="Revisa cada regla, completa lo que falte y confirma. Nada cambia hasta que confirmes."
      />
      <FineScheduleEditor
        initialRules={source.rules}
        assemblyId={source.assemblyId}
        proposalId={source.proposal?.id ?? null}
        gaps={result?.gaps ?? []}
        hasConflicts={Boolean(result?.conflicts.length)}
        nextVersion={(current?.version ?? 0) + 1}
        conciliationStageEnabled={context.conciliationStageEnabled}
      />
    </div>
  );
}
