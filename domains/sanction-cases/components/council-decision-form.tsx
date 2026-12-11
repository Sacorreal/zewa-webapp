"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { todayInColombia } from "@/lib/format";
import { COUNCIL_DECISION_LABELS } from "../content/sanction-case-labels";
import { useCaseAction } from "../hooks/use-sanction-case.hooks";
import type { CaseFormAction } from "../services/sanction-cases.actions";
import type { CouncilDecision, DefenseStage } from "../types/sanction-case.types";
import {
  appealDecisionSchema,
  councilSessionSchema,
  defenseDecisionSchema,
  motivatedNoDefenseSchema,
} from "../validations/sanction-case.schema";
import { AiAssistance } from "./ai-assistance";

/**
 * Cada decisión del Consejo: acción del API, opciones, esquema y textos.
 * `stage` habilita la asistencia IA (hay escrito que analizar) y `concept`, el
 * concepto que va en el documento.
 */
const MODES = {
  DEFENSE: {
    action: "decisions/defense",
    stage: "DEFENSE",
    concept: true,
    options: ["IMPOSE", "NOT_IMPOSE"],
    schema: defenseDecisionSchema,
    title: "Decisión sobre los descargos",
    description: "Analice los descargos y las pruebas y registre lo que decidió el Consejo en su sesión.",
  },
  NO_DEFENSE: {
    action: "decisions/no-defense",
    stage: null,
    concept: false,
    options: [],
    schema: councilSessionSchema,
    title: "Resolución sin descargos",
    description: "El investigado no presentó descargos en el término. Registre la sesión en la que el Consejo aprobó la resolución.",
  },
  NO_DEFENSE_MOTIVATED: {
    action: "decisions/no-defense",
    stage: null,
    concept: true,
    options: ["IMPOSE", "NOT_IMPOSE"],
    schema: motivatedNoDefenseSchema,
    title: "Resolución sin descargos",
    description:
      "El investigado no presentó descargos en el término. El Consejo valora los hechos con las pruebas del expediente: si no acreditan el hecho, no impone la sanción. La resolución va motivada con su concepto.",
  },
  APPEAL: {
    action: "decisions/appeal",
    stage: "APPEAL",
    concept: true,
    options: ["DISMISS_APPEAL", "GRANT_APPEAL"],
    schema: appealDecisionSchema,
    title: "Decisión sobre el recurso de reposición",
    description: "Argumentos insuficientes confirma la sanción; hecho probado la revoca y cierra el expediente.",
  },
} as const satisfies Record<
  string,
  {
    action: CaseFormAction;
    stage: DefenseStage | null;
    concept: boolean;
    options: readonly CouncilDecision[];
    schema: unknown;
    title: string;
    description: string;
  }
>;
export type CouncilDecisionMode = keyof typeof MODES;

type Errors = Partial<Record<"decision" | "concept" | "minutesNumber" | "sessionDate", string>>;

/** Formulario de decisión del Consejo (acta y fecha de sesión obligatorias). */
export function CouncilDecisionForm({ processId, mode }: { processId: string; mode: CouncilDecisionMode }) {
  const config = MODES[mode];
  const [decision, setDecision] = useState<CouncilDecision | null>(null);
  const [concept, setConcept] = useState("");
  const [analysisId, setAnalysisId] = useState<string>();
  const [minutesNumber, setMinutesNumber] = useState("");
  const [sessionDate, setSessionDate] = useState(todayInColombia());
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState<unknown>(null);
  const submit = useCaseAction(processId, "Decisión registrada. Se expidieron y enviaron los documentos.");

  function review() {
    const input = {
      minutesNumber,
      sessionDate,
      notes: notes || undefined,
      ...(config.options.length > 0 && { decision: decision ?? undefined }),
      ...(config.concept && { concept }),
      ...(config.stage && { analysisId }),
    };
    const parsed = config.schema.safeParse(input);
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      setErrors({
        decision: fields.decision?.[0],
        concept: fields.concept?.[0],
        minutesNumber: fields.minutesNumber?.[0],
        sessionDate: fields.sessionDate?.[0],
      });
      return;
    }
    setErrors({});
    setConfirming(parsed.data);
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-petrol/30 bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">{config.title}</h2>
        <p className="text-sm text-ink-soft">{config.description}</p>
      </header>
      <FormAlert message={submit.error?.message} />
      {config.stage && (
        <AiAssistance
          processId={processId}
          stage={config.stage}
          onUse={(analysis) => {
            setConcept(analysis.currentComment ?? "");
            setAnalysisId(analysis.id);
          }}
        />
      )}
      {config.options.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Decisión</legend>
          {config.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={`decision-${mode}`}
                value={option}
                checked={decision === option}
                onChange={() => setDecision(option)}
                className="accent-petrol"
              />
              {COUNCIL_DECISION_LABELS[option]}
            </label>
          ))}
          {errors.decision && (
            <p role="alert" className="text-xs text-destructive">
              {errors.decision}
            </p>
          )}
        </fieldset>
      )}
      {config.concept && (
        <FormField id={`concept-${mode}`} label="Concepto del Consejo" error={errors.concept} hint="Va en el documento que se notifica.">
          <Textarea
            {...fieldA11y(`concept-${mode}`, errors.concept)}
            rows={8}
            value={concept}
            onChange={(event) => setConcept(event.target.value)}
          />
        </FormField>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id={`minutes-${mode}`} label="Número del acta del Consejo" error={errors.minutesNumber}>
          <Input
            {...fieldA11y(`minutes-${mode}`, errors.minutesNumber)}
            value={minutesNumber}
            onChange={(event) => setMinutesNumber(event.target.value)}
          />
        </FormField>
        <FormField id={`session-${mode}`} label="Fecha de la sesión" error={errors.sessionDate}>
          <Input
            {...fieldA11y(`session-${mode}`, errors.sessionDate)}
            type="date"
            max={todayInColombia()}
            value={sessionDate}
            onChange={(event) => setSessionDate(event.target.value)}
          />
        </FormField>
      </div>
      <FormField id={`notes-${mode}`} label="Observaciones internas (opcional)">
        <Textarea id={`notes-${mode}`} rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </FormField>
      <Button className="w-fit" onClick={review} disabled={submit.isPending}>
        Registrar decisión
      </Button>
      <ConfirmationDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title="¿Registrar la decisión del Consejo?"
        description="Se expedirán y enviarán los documentos correspondientes. La decisión no se puede cambiar."
        confirmLabel="Registrar y notificar"
        pending={submit.isPending}
        onConfirm={() =>
          submit.mutate({ action: config.action, input: confirming }, { onSuccess: () => setConfirming(null) })
        }
      />
    </section>
  );
}
