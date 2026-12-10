import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { CurrentFineSchedulePanel } from "@/domains/fine-schedules/components/current-fine-schedule-panel";
import { FineProposalsTable, FineScheduleVersionsTable } from "@/domains/fine-schedules/components/fine-schedule-history";
import { FineScheduleScopePicker } from "@/domains/fine-schedules/components/fine-schedule-scope-picker";
import { RequestProposalButton } from "@/domains/fine-schedules/components/request-proposal-button";
import {
  getCurrentFineSchedule,
  getFineProposals,
  getFineScheduleContext,
  getFineScheduleVersions,
} from "@/domains/fine-schedules/services/fine-schedules.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Tabla de tasación" };

export default function FineSchedulePage({
  searchParams,
}: PageProps<"/conjunto/procesos-sancionatorios/configuracion/tabla-tasacion">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <FineScheduleContent searchParams={searchParams} />
    </Suspense>
  );
}

async function FineScheduleContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { asamblea } = firstValues(await searchParams);
  const [{ tenant }, context] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.fineSchedule),
    getFineScheduleContext(),
  ]);
  const assemblyId = asamblea ?? null;
  if (assemblyId && !context.assemblies.some(({ id }) => id === assemblyId)) notFound();

  const [current, proposals, versions] = await Promise.all([
    getCurrentFineSchedule(assemblyId),
    getFineProposals(assemblyId),
    getFineScheduleVersions(assemblyId),
  ]);
  const canManage = hasCapability(tenant.capabilities, CAPABILITY.FineScheduleManage);
  const proposalRunning = proposals.some(({ status }) => status === "RUNNING");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <FineScheduleScopePicker assemblies={context.assemblies} assemblyId={assemblyId} />
        {canManage && current && <RequestProposalButton assemblyId={assemblyId} running={proposalRunning} variant="outline" />}
      </div>
      <p className="max-w-3xl text-sm text-ink-soft">
        El agente lee el reglamento y el manual del conjunto (y, para IPA, los documentos de la asamblea) y propone las
        reglas con sus citas. El sistema calcula cada multa con la tabla confirmada, sin superar el tope de la Ley 675
        de 2001.
      </p>
      <CurrentFineSchedulePanel
        schedule={current}
        assemblyId={assemblyId}
        canManage={canManage}
        proposalRunning={proposalRunning}
      />
      <FineProposalsTable proposals={proposals} />
      <FineScheduleVersionsTable versions={versions} />
    </div>
  );
}
