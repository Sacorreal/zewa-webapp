"use client";

import { useState } from "react";
import { type Choice, ChoiceSelect } from "@/components/shared/choice-select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CitationList } from "@/domains/fine-schedules/components/citation-list";
import { modifierWording } from "../../content/psc-classification-labels";
import {
  useClassificationOptions,
  useClassificationSimulation,
  useConfirmPscClassification,
  useDiscardPscCase,
} from "../../hooks/use-psc-classification.hooks";
import type { FineClassification } from "../../types/psc-classification.types";
import {
  confirmClassificationFormSchema,
  departsFromProposal,
  JUSTIFICATION_MAX_LENGTH,
} from "../../validations/psc-classification.schema";
import { FineCalculationSummary } from "./fine-calculation-summary";

/**
 * Paso 5.3: un consejero confirma la conducta (la propuesta o la que elija,
 * con justificación) o descarta el proceso. No exige sesión ni acta: queda
 * registrado quién y cuándo. Antes de confirmar ve el valor o la medida y si
 * el caso pasaría por conciliación (CA-24).
 */
export function ClassificationConfirmForm({
  processId,
  code,
  classification,
}: {
  processId: string;
  code: string;
  /** Propuesta terminada del agente; `null` para clasificar a mano. */
  classification: FineClassification | null;
}) {
  const result = classification?.status === "COMPLETED" ? classification.result : null;
  const classificationId = result ? classification!.id : null;
  const proposedConduct = result?.outcome === "CLASSIFIED" ? result.conductKey : null;

  const [conductKey, setConductKey] = useState<string | null>(proposedConduct);
  const [modifierKeys, setModifierKeys] = useState<string[]>(
    proposedConduct ? (result?.modifiers.map(({ key }) => key) ?? []) : [],
  );
  const [justification, setJustification] = useState("");
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const options = useClassificationOptions(processId, classificationId);
  const selection = conductKey ? { classificationId, conductKey, modifierKeys } : null;
  const simulation = useClassificationSimulation(processId, selection);
  const confirm = useConfirmPscClassification(processId);
  const discard = useDiscardPscCase(processId);

  const conducts = options.data?.conducts ?? [];
  const conduct = conducts.find(({ key }) => key === conductKey);
  const departs = conductKey !== null && departsFromProposal(result, { conductKey, modifierKeys });
  const choices: Choice<string>[] = conducts.map(({ key, name, conciliation }) => ({
    value: key,
    label: `${name}${key === proposedConduct ? " (propuesta del agente)" : ""}${conciliation.required ? " · pasaría por conciliación" : ""}`,
  }));

  function selectConduct(key: string) {
    setConductKey(key);
    setModifierKeys(key === proposedConduct ? (result?.modifiers.map((modifier) => modifier.key) ?? []) : []);
  }

  function toggleModifier(key: string, checked: boolean) {
    setModifierKeys((current) => (checked ? [...current, key] : current.filter((item) => item !== key)));
  }

  function review() {
    const parsed = confirmClassificationFormSchema(result).safeParse({
      classificationId,
      conductKey: conductKey ?? "",
      modifierKeys,
      justification,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setConfirming(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <FormField id="psc-conduct" label="Conducta" error={!conductKey ? error : undefined}>
        <ChoiceSelect
          id="psc-conduct"
          choices={choices}
          value={conductKey}
          onChange={selectConduct}
          placeholder={options.isLoading ? "Cargando el catálogo…" : "Elegir conducta del catálogo"}
          disabled={options.isLoading}
        />
      </FormField>
      {options.error && <p className="text-sm text-destructive">{options.error.message}</p>}

      {conduct && (
        <div className="flex flex-col gap-3">
          {conduct.description && <p className="text-sm text-ink-soft">{conduct.description}</p>}
          <CitationList citations={conduct.citations} />
          {conduct.modifiers.length > 0 && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium text-navy">Agravantes y atenuantes acreditados</legend>
              {conduct.modifiers.map((modifier) => (
                <label key={modifier.key} className="flex items-center gap-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    className="size-4 accent-petrol"
                    checked={modifierKeys.includes(modifier.key)}
                    onChange={(event) => toggleModifier(modifier.key, event.target.checked)}
                  />
                  {modifierWording(modifier)}
                </label>
              ))}
            </fieldset>
          )}
          {simulation.data && (
            <FineCalculationSummary evaluation={simulation.data} label="Resultado de esta clasificación" />
          )}
        </div>
      )}

      <FormField
        id="psc-justification"
        label={departs ? "Justificación (obligatoria)" : "Justificación (opcional)"}
        error={conductKey ? error : undefined}
        hint={
          departs
            ? result
              ? "La clasificación se aparta de la propuesta del agente: explica por qué."
              : "Se clasifica sin propuesta del agente: explica la conducta elegida."
            : undefined
        }
      >
        <Textarea
          rows={3}
          maxLength={JUSTIFICATION_MAX_LENGTH}
          value={justification}
          onChange={(event) => setJustification(event.target.value)}
          {...fieldA11y("psc-justification", error)}
        />
      </FormField>

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="destructive" onClick={() => setDiscarding(true)}>
          Descartar proceso
        </Button>
        <Button type="button" onClick={review} disabled={!conductKey}>
          Confirmar clasificación
        </Button>
      </div>

      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Confirmar la clasificación de ${code}`}
        description={`La conducta «${conduct?.name ?? ""}» queda confirmada, el proceso pasa a CLASIFICADO y se expide el auto de apertura, que se envía a la administración y al Consejo. No se puede deshacer.`}
        confirmLabel="Confirmar"
        pending={confirm.isPending}
        onConfirm={() =>
          confirm.mutate(
            { classificationId, conductKey: conductKey!, modifierKeys, justification },
            { onSettled: () => setConfirming(false) },
          )
        }
      />
      <ReasonDialog
        open={discarding}
        onOpenChange={setDiscarding}
        title={`Descartar el proceso ${code}`}
        description="Si el hecho no es sancionable, el proceso queda ANULADO con tu justificación y su número no se reutiliza. No se puede deshacer."
        confirmLabel="Descartar proceso"
        tone="destructive"
        pending={discard.isPending}
        error={discard.error?.message}
        onConfirm={(reason) => discard.mutate(reason, { onSuccess: () => setDiscarding(false) })}
      />
    </div>
  );
}
