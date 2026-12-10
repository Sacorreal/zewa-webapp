"use client";

import { CircleAlert, FileCheck2, Loader2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { buttonVariants } from "@/components/ui/button";
import { fineScheduleEditorRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { OMISSION_LABELS, RUN_STATUS, SOURCE_ROLE_LABELS } from "../content/fine-schedule-labels";
import { draftFromProposedRule } from "../content/rule-draft";
import { useFineProposal } from "../hooks/use-fine-schedules.hooks";
import type { FineProposal, ProposalFinding } from "../types/fine-schedule.types";
import { CitationList } from "./citation-list";
import { FineRuleList } from "./fine-rule-list";

/**
 * Propuesta del agente: reglas con citas, vacíos, ambigüedades y conflictos
 * (que el agente expone sin resolver), avisos del sistema y documentos
 * consultados. Desde aquí se pasa a completarla y confirmarla.
 */
export function FineProposalReview({ initial, canManage }: { initial: FineProposal; canManage: boolean }) {
  const proposal = useFineProposal(initial);
  const result = proposal.proposal;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white p-5 shadow-card">
        <div className="flex flex-col gap-1 text-sm">
          <span className="flex items-center gap-2">
            <StatusPill {...RUN_STATUS[proposal.status]} />
            <span className="text-ink-soft">
              Solicitada por {proposal.requestedByName ?? "una persona que ya no pertenece al conjunto"} el{" "}
              {formatDateTime(proposal.requestedAt)}
            </span>
          </span>
          {proposal.model && <span className="text-xs text-ink-soft">Modelo: {proposal.model}</span>}
        </div>
        {canManage && proposal.status === "COMPLETED" && result && (
          <Link href={fineScheduleEditorRoute({ proposalId: proposal.id })} className={buttonVariants()}>
            <FileCheck2 data-icon="inline-start" aria-hidden="true" />
            Revisar y confirmar
          </Link>
        )}
      </div>

      {proposal.status === "RUNNING" && (
        <p className="flex items-center gap-2 rounded-card bg-subtle px-4 py-3 text-sm text-ink-soft">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          El agente está leyendo los documentos. Esta página se actualiza sola.
        </p>
      )}
      {proposal.status === "FAILED" && (
        <p role="alert" className="flex items-center gap-2 rounded-card bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <CircleAlert className="size-4" aria-hidden="true" />
          {proposal.failureReason ?? "La propuesta no terminó."}
        </p>
      )}

      {result && (
        <>
          <Block title="Resumen">
            <p className="whitespace-pre-line text-sm">{result.summary}</p>
          </Block>
          <FindingsBlock
            title="Conflictos entre documentos"
            description="El agente no los resuelve: al confirmar, elige y explica en la justificación cómo los resolviste."
            findings={result.conflicts}
          />
          <FindingsBlock
            title="Ambigüedades"
            description="Textos que admiten más de una lectura, o condiciones que el sistema no puede evaluar con los datos del expediente."
            findings={result.ambiguities}
          />
          {result.gaps.some(({ ruleKey }) => ruleKey === null) && (
            <Block title="Vacíos generales">
              <ul className="list-disc pl-5 text-sm">
                {result.gaps
                  .filter(({ ruleKey }) => ruleKey === null)
                  .map((gap) => (
                    <li key={`${gap.field}-${gap.description}`}>
                      <span className="font-medium">{gap.field}:</span> {gap.description}
                    </li>
                  ))}
              </ul>
            </Block>
          )}
          <NoticesBlock notices={[...result.notices, ...result.adjustments]} />
          <section className="flex flex-col gap-3">
            <SectionHeader
              title="Reglas propuestas"
              description="Los campos «por definir» son vacíos de la norma: se completan antes de confirmar."
            />
            <FineRuleList rules={result.rules.map(draftFromProposedRule)} gaps={result.gaps} />
          </section>
        </>
      )}

      {proposal.sources.length > 0 && (
        <Block title="Documentos consultados">
          <ul className="flex flex-col gap-1 text-sm">
            {proposal.sources.map((source) => (
              <li key={source.label} className="flex flex-wrap gap-x-2">
                <span className="font-mono text-xs text-ink-soft">{source.label}</span>
                <span className="font-medium text-navy">{source.name}</span>
                <span className="text-ink-soft">({SOURCE_ROLE_LABELS[source.role]})</span>
                {source.omission && <span className="text-warning-ink">· No leído: {OMISSION_LABELS[source.omission]}</span>}
              </li>
            ))}
          </ul>
        </Block>
      )}
    </div>
  );
}

function Block({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">{title}</h2>
        {description && <p className="text-sm text-ink-soft">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function FindingsBlock({
  title,
  description,
  findings,
}: {
  title: string;
  description: string;
  findings: readonly ProposalFinding[];
}) {
  if (!findings.length) return null;
  return (
    <Block title={title} description={description}>
      <ul className="flex flex-col gap-3">
        {findings.map((finding) => (
          <li key={finding.description} className="flex flex-col gap-1.5 text-sm">
            <span>
              {finding.ruleKey && <span className="mr-2 font-mono text-xs text-ink-soft">{finding.ruleKey}</span>}
              {finding.description}
            </span>
            <CitationList citations={finding.citations} />
          </li>
        ))}
      </ul>
    </Block>
  );
}

/** Correcciones del sistema sobre la respuesta del agente (citas descartadas, claves normalizadas). */
function NoticesBlock({ notices }: { notices: readonly string[] }) {
  if (!notices.length) return null;
  return (
    <Block title="Avisos del sistema" description="Lo que el sistema descartó o corrigió de la respuesta del agente.">
      <ul className="list-disc pl-5 text-sm text-ink-soft">
        {notices.map((notice) => (
          <li key={notice}>{notice}</li>
        ))}
      </ul>
    </Block>
  );
}
