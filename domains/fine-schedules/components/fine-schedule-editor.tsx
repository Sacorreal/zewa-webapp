"use client";

import { Pencil, Plus, Trash2, UserCheck } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CONCILIATION_STAGE_ANCHOR } from "@/domains/sanction-settings/content/sanction-settings-labels";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { ActionError } from "@/lib/actions/unwrap-action";
import { PROCESS_TYPE_LABELS } from "../content/fine-schedule-labels";
import { assumeAsOwn, newRuleDraft } from "../content/rule-draft";
import { useConfirmFineSchedule } from "../hooks/use-fine-schedules.hooks";
import type { FineProcessType, ProposalGap } from "../types/fine-schedule.types";
import { FINE_LIMITS, type FineRuleDraft, ruleDraftErrors } from "../validations/fine-schedule.schema";
import { FineRuleCard } from "./fine-rule-card";
import { FineRuleFormDialog } from "./rule-form/fine-rule-form-dialog";

interface FineScheduleEditorProps {
  initialRules: FineRuleDraft[];
  assemblyId: string | null;
  /** Propuesta del agente de la que salen las reglas y sus citas. */
  proposalId: string | null;
  gaps: readonly ProposalGap[];
  /** La propuesta reportó conflictos entre documentos: la justificación es obligatoria. */
  hasConflicts: boolean;
  nextVersion: number;
  conciliationStageEnabled: boolean;
}

type Editing = { index: number | null; draft: FineRuleDraft } | null;

/**
 * Borrador de una versión nueva: se corrigen, completan, quitan o agregan
 * reglas y se confirma. Lo confirmado no se edita: corregirlo crea otra versión.
 */
export function FineScheduleEditor({
  initialRules,
  assemblyId,
  proposalId,
  gaps,
  hasConflicts,
  nextVersion,
  conciliationStageEnabled,
}: FineScheduleEditorProps) {
  const justificationId = useId();
  const [rules, setRules] = useState(initialRules);
  const [editing, setEditing] = useState<Editing>(null);
  const [justification, setJustification] = useState("");
  const [justificationError, setJustificationError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const confirm = useConfirmFineSchedule();
  const allowedTypes: FineProcessType[] = assemblyId ? ["IPA"] : ["IPA", "PSC"];
  const ruleErrors = rules.map(ruleDraftErrors);
  const incomplete = ruleErrors.filter((errors) => errors.length).length;
  const requiresConciliation = rules.some(
    ({ processType, conciliationRequirement }) => processType === "PSC" && conciliationRequirement === "REQUIRED",
  );
  const apiErrors = confirm.error instanceof ActionError ? confirm.error.details : confirm.error ? [confirm.error.message] : [];

  const keysExcept = (index: number | null) => rules.filter((_, position) => position !== index).map(({ key }) => key);
  const replaceAt = (index: number, draft: FineRuleDraft) =>
    setRules((current) => current.map((rule, position) => (position === index ? draft : rule)));

  function save(draft: FineRuleDraft) {
    confirm.reset();
    if (editing?.index == null) setRules((current) => [...current, draft]);
    else replaceAt(editing.index, draft);
  }

  function startConfirm() {
    if (hasConflicts && !justification.trim()) {
      setJustificationError("La propuesta reportó conflictos entre documentos: explica cómo los resolviste.");
      return;
    }
    setJustificationError(undefined);
    setConfirming(true);
  }

  function submit() {
    confirm.mutate(
      {
        assemblyId: assemblyId ?? undefined,
        proposalId: proposalId ?? undefined,
        rules,
        justification: justification.trim() || undefined,
      },
      { onSettled: () => setConfirming(false) },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title={`Reglas de la versión ${nextVersion}`}
        description={
          proposalId
            ? "Parten de la propuesta del agente. Las citas solo se pueden quitar; una regla sin cita se confirma como del administrador."
            : "Reglas del administrador, sin citas a los documentos."
        }
        actions={allowedTypes.map((type) => (
          <Button
            key={type}
            variant="outline"
            disabled={rules.length >= FINE_LIMITS.rules || (type === "IPA" && rules.some((rule) => rule.processType === "IPA"))}
            onClick={() => setEditing({ index: null, draft: newRuleDraft(type, keysExcept(null)) })}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            {type === "IPA" ? "Regla IPA" : "Conducta de convivencia"}
          </Button>
        ))}
      />

      {requiresConciliation && !conciliationStageEnabled && (
        <p className="rounded-card border border-warning-ink/20 bg-warning-soft p-3 text-sm text-warning-ink">
          Hay conductas que exigen la conciliación previa, pero el conjunto no tiene habilitada la etapa de conciliación
          ante el comité de convivencia. No se podrá confirmar la tabla así:{" "}
          <Link href={`${TENANT_ROUTES.sanctionNumbering}#${CONCILIATION_STAGE_ANCHOR}`} className="font-medium underline">
            habilita la etapa
          </Link>{" "}
          o cambia la exigencia de esas conductas.
        </p>
      )}

      {rules.length === 0 ? (
        <p className="rounded-card bg-subtle px-4 py-3 text-sm text-ink-soft">
          Agrega al menos una regla ({allowedTypes.map((type) => PROCESS_TYPE_LABELS[type]).join(" o ")}).
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {rules.map((rule, index) => (
            <FineRuleCard
              key={`${rule.key}-${index}`}
              rule={rule}
              gaps={gaps.filter(({ ruleKey }) => ruleKey === rule.key)}
              errors={ruleErrors[index]}
              actions={
                <>
                  <Button variant="outline" size="sm" onClick={() => setEditing({ index, draft: rule })}>
                    <Pencil data-icon="inline-start" aria-hidden="true" />
                    {ruleErrors[index].length ? "Completar" : "Editar"}
                  </Button>
                  {rule.origin === "AGENT" && (
                    <Button variant="outline" size="sm" onClick={() => replaceAt(index, assumeAsOwn(rule))}>
                      <UserCheck data-icon="inline-start" aria-hidden="true" />
                      Asumir como propia
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setRules((current) => current.filter((_, position) => position !== index))}
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                    Quitar
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card">
        <FormField
          id={justificationId}
          label={hasConflicts ? "Justificación (obligatoria)" : "Justificación"}
          hint="Explica cómo resolviste los conflictos entre documentos y por qué te apartas de la exigencia de conciliación propuesta, si es el caso."
          error={justificationError}
        >
          <Textarea
            {...fieldA11y(justificationId, justificationError)}
            rows={4}
            maxLength={FINE_LIMITS.justification}
            value={justification}
            onChange={(event) => setJustification(event.target.value)}
          />
        </FormField>
        {apiErrors.length > 0 && (
          <ul role="alert" className="list-disc rounded-card border border-destructive/30 bg-destructive/5 py-3 pr-3 pl-8 text-sm text-destructive">
            {apiErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={!rules.length || incomplete > 0 || confirm.isPending} onClick={startConfirm}>
            Confirmar versión {nextVersion}
          </Button>
          {incomplete > 0 && (
            <span className="text-sm text-ink-soft">
              {incomplete === 1 ? "Una regla está incompleta." : `${incomplete} reglas están incompletas.`}
            </span>
          )}
        </div>
      </section>

      {editing && (
        <FineRuleFormDialog
          open
          onOpenChange={(open) => !open && setEditing(null)}
          title={editing.index == null ? "Nueva regla" : "Editar regla"}
          initial={editing.draft}
          allowedTypes={allowedTypes}
          takenKeys={keysExcept(editing.index)}
          onSave={save}
        />
      )}

      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Confirmar la versión ${nextVersion}`}
        description="Será la tabla vigente para tasar desde ahora. Las versiones anteriores se conservan y los procesos ya tasados no cambian. Una versión confirmada no se edita: corregirla exige otra versión."
        confirmLabel="Confirmar"
        pending={confirm.isPending}
        onConfirm={submit}
      />
    </div>
  );
}
