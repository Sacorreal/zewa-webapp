import type { ReactNode } from "react";
import { StatusPill } from "@/components/shared/status-pill";
import {
  BASE_LABELS,
  capWording,
  conciliationWording,
  MODIFIER_KIND_LABELS,
  recidivismWording,
  roundingWording,
  ruleTitle,
  scaleWording,
} from "../content/fine-schedule-labels";
import type { ProposalGap } from "../types/fine-schedule.types";
import type { FineRuleDraft } from "../validations/fine-schedule.schema";
import { CitationList } from "./citation-list";

interface FineRuleCardProps {
  rule: FineRuleDraft;
  /** Vacíos que reportó el agente para esta regla. */
  gaps?: readonly ProposalGap[];
  /** Problemas que impiden confirmarla (editor). */
  errors?: readonly string[];
  actions?: ReactNode;
}

/**
 * Regla de la tabla en solo lectura: escala por ocurrencia (dinero o medida),
 * reincidencia, modificadores, tope, redondeo, conciliación previa y citas.
 * Muestra igual las reglas propuestas, confirmadas o en edición.
 */
export function FineRuleCard({ rule, gaps = [], errors = [], actions }: FineRuleCardProps) {
  const pecuniary = rule.sanctionKind === "PECUNIARY";
  const recidivism = recidivismWording(rule);
  const cap = pecuniary ? capWording(rule) : null;
  const conciliation = conciliationWording(rule);

  return (
    <article className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="type-h4 text-navy">{ruleTitle(rule)}</h3>
          {rule.processType === "PSC" && rule.conductDescription && (
            <p className="text-sm text-ink-soft">{rule.conductDescription}</p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <StatusPill
              label={rule.origin === "AGENT" ? "Propuesta por el agente" : "Definida por el administrador"}
              tone="neutral"
            />
            {!pecuniary && <StatusPill label="No pecuniaria" tone="neutral" />}
            {rule.unverified && <StatusPill label="Sin cita verificada" tone="warning" />}
            <span className="self-center font-mono text-xs text-ink-soft">{rule.key}</span>
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>

      {errors.length > 0 && (
        <ul role="alert" className="list-disc rounded-md bg-destructive/5 py-2 pr-3 pl-7 text-xs text-destructive">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}

      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {pecuniary && <Item label="Base">{rule.base ? BASE_LABELS[rule.base] : <Pending />}</Item>}
        {recidivism && <Item label="Reincidencia">{recidivism}</Item>}
        {cap && <Item label="Tope del reglamento">{cap}</Item>}
        {pecuniary && <Item label="Redondeo">{roundingWording(rule)}</Item>}
        {rule.basis && <Item label="Fundamento">{rule.basis}</Item>}
      </dl>

      <section className="flex flex-col gap-2">
        <h4 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Escala por ocurrencia</h4>
        <ol className="flex flex-col divide-y divide-line rounded-md border border-line">
          {scaleWording(rule.steps).map(({ occurrence, value, measure }) => (
            <li key={occurrence} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-sm">
              <span className="w-24 shrink-0 font-medium text-navy">{occurrence}</span>
              <span className="flex-1">{value}</span>
              {measure && <StatusPill label="Medida no pecuniaria" tone="neutral" />}
            </li>
          ))}
        </ol>
      </section>

      {rule.modifiers.length > 0 && (
        <section className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Agravantes y atenuantes</h4>
          <ul className="flex flex-col gap-2">
            {rule.modifiers.map((modifier) => (
              <li key={modifier.key || modifier.label} className="flex flex-col gap-1 text-sm">
                <span>
                  <span className="font-medium text-navy">{MODIFIER_KIND_LABELS[modifier.kind]}:</span>{" "}
                  {modifier.label} ({modifier.kind === "AGGRAVATING" ? "+" : "−"}
                  {modifier.percent || "?"} %)
                </span>
                <CitationList citations={modifier.citations} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {conciliation && (
        <section className="flex flex-col gap-2 rounded-md bg-subtle p-3">
          <h4 className="text-sm font-medium text-navy">{conciliation}</h4>
          <CitationList
            citations={rule.conciliationCitations}
            empty={rule.conciliationRequirement === "NOT_REQUIRED" ? "El reglamento no exige conciliación previa." : undefined}
          />
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h4 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Citas de la regla</h4>
        <CitationList citations={rule.citations} empty="Sin citas: regla definida por el administrador." />
      </section>

      {gaps.length > 0 && (
        <section className="flex flex-col gap-1 rounded-md bg-warning-soft p-3 text-sm text-warning-ink">
          <h4 className="font-medium">Vacíos que reportó el agente</h4>
          <ul className="list-disc pl-5">
            {gaps.map((gap) => (
              <li key={`${gap.field}-${gap.description}`}>
                <span className="font-medium">{gap.field}:</span> {gap.description}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const Pending = () => <span className="text-warning-ink">Por definir</span>;
