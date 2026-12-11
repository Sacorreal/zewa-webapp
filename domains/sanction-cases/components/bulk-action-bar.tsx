"use client";

import { useState } from "react";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SANCTION_STATUS_LABELS } from "@/domains/sanction-processes/content/sanction-labels";
import type { SanctionProcessType } from "@/domains/sanction-processes/types/sanction-process.types";
import { CAPABILITY, type CapabilityKey, hasCapability } from "@/lib/auth/capabilities";
import { todayInColombia } from "@/lib/format";
import { BULK_ACTION_LABELS } from "../content/sanction-case-labels";
import { useBulkCaseAction } from "../hooks/use-sanction-case.hooks";
import type { BulkCaseAction, BulkItemResult } from "../types/sanction-case.types";
import { bulkActionSchema } from "../validations/sanction-case.schema";

/** Capacidad que exige cada acción masiva (espejo de `BulkCaseActions` en zewa-api). */
const ACTION_CAPABILITY: Record<BulkCaseAction, CapabilityKey> = {
  NO_DEFENSE_RESOLUTION: CAPABILITY.SanctionsCouncilDecide,
  JUDICIAL_NOT_FILED: CAPABILITY.SanctionsCouncilDecide,
  ACCOUNTING_CHARGED: CAPABILITY.SanctionAccountingCharge,
  PAYMENT_PENDING: CAPABILITY.SanctionPaymentsManage,
};

export const bulkActionsFor = (capabilities: readonly string[]): BulkCaseAction[] =>
  (Object.keys(ACTION_CAPABILITY) as BulkCaseAction[]).filter((action) =>
    hasCapability(capabilities, ACTION_CAPABILITY[action]),
  );

/**
 * Acciones que admite la selección: la resolución sin descargos en bloque no
 * aplica a convivencia (PSC), que exige el concepto del Consejo en cada
 * expediente (CA-15).
 */
export const bulkActionsForSelection = (
  actions: readonly BulkCaseAction[],
  selectedTypes: readonly SanctionProcessType[],
): BulkCaseAction[] =>
  selectedTypes.includes("PSC") ? actions.filter((action) => action !== "NO_DEFENSE_RESOLUTION") : [...actions];

/**
 * Cambio masivo de estados: la misma acción sobre varios expedientes, cada uno
 * con sus propias reglas. Al terminar muestra el resultado por expediente.
 */
export function BulkActionBar({
  selected,
  codes,
  actions,
  onDone,
}: {
  selected: string[];
  codes: Record<string, string>;
  actions: BulkCaseAction[];
  onDone: () => void;
}) {
  const [action, setAction] = useState<BulkCaseAction | null>(null);
  const [minutesNumber, setMinutesNumber] = useState("");
  const [sessionDate, setSessionDate] = useState(todayInColombia());
  const [error, setError] = useState<string>();
  const [results, setResults] = useState<BulkItemResult[] | null>(null);
  const bulk = useBulkCaseAction();

  function run() {
    const parsed = bulkActionSchema.safeParse({
      action: action ?? undefined,
      processIds: selected,
      ...(action === "NO_DEFENSE_RESOLUTION" ? { minutesNumber, sessionDate } : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    bulk.mutate(parsed.data, { onSuccess: setResults });
  }

  return (
    <section className="flex flex-col gap-3 rounded-card border border-petrol/30 bg-white p-4 shadow-card">
      <p className="text-sm font-medium text-navy">
        {selected.length} {selected.length === 1 ? "expediente seleccionado" : "expedientes seleccionados"}
      </p>
      <FormAlert message={error ?? bulk.error?.message} />
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <FormField id="bulk-action" label="Acción">
          <ChoiceSelect
            id="bulk-action"
            choices={actions.map((value) => ({ value, label: BULK_ACTION_LABELS[value] }))}
            value={action}
            onChange={setAction}
            placeholder="Elige la acción"
          />
        </FormField>
        {action === "NO_DEFENSE_RESOLUTION" && (
          <>
            <FormField id="bulk-minutes" label="Acta del Consejo">
              <Input id="bulk-minutes" value={minutesNumber} onChange={(event) => setMinutesNumber(event.target.value)} />
            </FormField>
            <FormField id="bulk-session" label="Fecha de la sesión">
              <Input
                id="bulk-session"
                type="date"
                max={todayInColombia()}
                value={sessionDate}
                onChange={(event) => setSessionDate(event.target.value)}
              />
            </FormField>
          </>
        )}
        <Button onClick={run} disabled={bulk.isPending || !action}>
          {bulk.isPending ? "Aplicando…" : "Aplicar"}
        </Button>
      </div>

      <Dialog
        open={results !== null}
        onOpenChange={(open) => {
          if (!open) {
            setResults(null);
            onDone();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resultado del cambio masivo</DialogTitle>
            <DialogDescription>
              {results?.filter(({ ok }) => ok).length ?? 0} de {results?.length ?? 0} expedientes cambiaron de estado.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto text-sm">
            {results?.map((result) => (
              <li key={result.processId} className="flex flex-col">
                <span className="font-medium text-navy">{codes[result.processId] ?? result.processId}</span>
                <span className={result.ok ? "text-ink-soft" : "text-destructive"}>
                  {result.ok && result.status ? SANCTION_STATUS_LABELS[result.status].label : result.error}
                </span>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button
              onClick={() => {
                setResults(null);
                onDone();
              }}
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
