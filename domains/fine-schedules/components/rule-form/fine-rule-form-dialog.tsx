"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BASE_LABELS,
  CONCILIATION_LABELS,
  PROCESS_TYPE_LABELS,
  RECIDIVISM_SCOPE_LABELS,
  RECIDIVISM_SUBJECT_LABELS,
  ROUNDING_MODE_LABELS,
  SANCTION_KIND_LABELS,
  UNIT_LABELS,
} from "../../content/fine-schedule-labels";
import type { FineProcessType, FineRule } from "../../types/fine-schedule.types";
import {
  CAP_UNITS_BY_BASE,
  FINE_LIMITS,
  type FineRuleDraft,
  fineRuleDraftSchema,
} from "../../validations/fine-schedule.schema";
import { DraftCitations } from "./draft-citations";
import { choicesOf, DraftCheckbox, DraftInput, DraftSelect, DraftTextarea, type DraftControl } from "./draft-fields";
import { RuleModifiersFields } from "./rule-modifiers-fields";
import { RuleStepsFields } from "./rule-steps-fields";

const ROUNDING_MULTIPLE_CHOICES = [
  { value: "1", label: "Al peso" },
  { value: "100", label: "A la centena" },
  { value: "1000", label: "Al millar" },
] as const;

interface FineRuleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  initial: FineRuleDraft;
  /** En la tabla de una asamblea solo cabe la regla IPA. */
  allowedTypes: readonly FineProcessType[];
  /** Claves de las demás reglas de la tabla. */
  takenKeys: readonly string[];
  onSave: (draft: FineRuleDraft) => void;
}

/**
 * Edición de una regla de la tabla: completar los vacíos del agente, corregir
 * valores o definir una regla propia. Valida lo mismo que zewa-api.
 */
export function FineRuleFormDialog({
  open,
  onOpenChange,
  title,
  initial,
  allowedTypes,
  takenKeys,
  onSave,
}: FineRuleFormDialogProps) {
  const form = useForm<FineRuleDraft, unknown, FineRule>({
    resolver: zodResolver(fineRuleDraftSchema),
    values: initial,
  });
  const { control, handleSubmit, getValues, setError } = form;
  const [processType, sanctionKind, base, hasRecidivism, hasCap, roundingMode, requirement, origin] = useWatch({
    control,
    name: [
      "processType",
      "sanctionKind",
      "base",
      "hasRecidivism",
      "hasCap",
      "roundingMode",
      "conciliationRequirement",
      "origin",
    ],
  });
  const psc = processType === "PSC";
  const pecuniary = sanctionKind === "PECUNIARY";

  const submit = handleSubmit(() => {
    const draft = getValues();
    if (takenKeys.includes(draft.key)) {
      setError("key", { message: "Otra regla de la tabla ya usa esta clave." });
      return;
    }
    onSave(draft);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Completa lo que la norma no define y corrige lo necesario. Los valores por encima del tope legal se
            confirman, pero al tasar se limitan a dos cuotas (Ley 675 de 2001, art. 59).
          </DialogDescription>
        </DialogHeader>

        <form id="fine-rule-form" noValidate onSubmit={submit} className="flex flex-col gap-6">
          <Group title="Identificación">
            <div className="grid gap-4 sm:grid-cols-2">
              <DraftSelect
                control={control}
                name="processType"
                label="Tipo de proceso"
                choices={choicesOf(PROCESS_TYPE_LABELS).filter(({ value }) => allowedTypes.includes(value))}
              />
              <DraftInput
                control={control}
                name="key"
                label="Clave"
                hint="Identificador técnico: minúsculas, números y guiones."
                maxLength={FINE_LIMITS.key}
              />
            </div>
            {psc && (
              <>
                <DraftInput control={control} name="conductName" label="Conducta" maxLength={FINE_LIMITS.name} />
                <DraftTextarea
                  control={control}
                  name="conductDescription"
                  label="Descripción de la conducta"
                  maxLength={FINE_LIMITS.description}
                />
              </>
            )}
          </Group>

          <Group title="Sanción">
            <div className="grid gap-4 sm:grid-cols-2">
              <DraftSelect
                control={control}
                name="sanctionKind"
                label="Clase de sanción"
                choices={choicesOf(SANCTION_KIND_LABELS, psc ? [] : ["NON_PECUNIARY"])}
                hint="Pecuniaria si al menos un escalón es una multa en dinero."
              />
              {pecuniary && (
                <DraftSelect
                  control={control}
                  name="base"
                  label="Base del cálculo"
                  choices={choicesOf(BASE_LABELS)}
                  hint={
                    base === "MINIMUM_WAGE"
                      ? "Se usa el SMMLV que registra ZEWA para el año en que se impone la multa. El tope legal sigue siendo de dos cuotas de la unidad."
                      : undefined
                  }
                />
              )}
            </div>
            <RuleStepsFields control={control} />
          </Group>

          <Group title="Reincidencia">
            <DraftCheckbox
              control={control}
              name="hasRecidivism"
              label="La escala cuenta antecedentes"
              hint="Obligatorio si hay más de un escalón."
            />
            {hasRecidivism && (
              <div className="grid gap-4 sm:grid-cols-3">
                <DraftInput
                  control={control}
                  name="windowMonths"
                  label="Ventana (meses)"
                  type="number"
                  hint="Hacia atrás desde la fecha del hecho."
                />
                <DraftSelect
                  control={control}
                  name="recidivismSubject"
                  label="Sujeto"
                  choices={choicesOf(RECIDIVISM_SUBJECT_LABELS, psc ? [] : ["RESPONDENT"])}
                />
                <DraftSelect
                  control={control}
                  name="recidivismScope"
                  label="Qué cuenta como antecedente"
                  choices={choicesOf(RECIDIVISM_SCOPE_LABELS)}
                />
              </div>
            )}
          </Group>

          {pecuniary && (
            <Group title="Ajustes del valor">
              <RuleModifiersFields control={control} />
              <DraftCheckbox control={control} name="hasCap" label="El reglamento fija un tope propio" />
              {hasCap && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <DraftInput control={control} name="capValue" label="Tope" type="number" />
                  <DraftSelect
                    control={control}
                    name="capUnit"
                    label="Unidad del tope"
                    choices={choicesOf(UNIT_LABELS).filter(({ value }) => !base || CAP_UNITS_BY_BASE[base].includes(value))}
                  />
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <DraftSelect
                  control={control}
                  name="roundingMode"
                  label="Redondeo"
                  choices={choicesOf(ROUNDING_MODE_LABELS)}
                  placeholder="Al peso más cercano (por defecto)"
                />
                {roundingMode && (
                  <DraftSelect
                    control={control}
                    name="roundingMultiple"
                    label="Múltiplo"
                    choices={ROUNDING_MULTIPLE_CHOICES}
                  />
                )}
              </div>
            </Group>
          )}

          {psc && (
            <Group title="Conciliación previa ante el comité de convivencia">
              <DraftSelect
                control={control}
                name="conciliationRequirement"
                label="¿El reglamento la exige antes de sancionar?"
                choices={choicesOf(CONCILIATION_LABELS)}
                hint="Una facultad («podrá acudir al comité») no es exigencia."
              />
              {requirement === "REQUIRED" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <DraftCheckbox
                    control={control}
                    name="onlyWithAffectedParty"
                    label="Solo si el expediente tiene parte afectada"
                  />
                  <DraftInput
                    control={control}
                    name="upToOccurrence"
                    label="Solo hasta la ocurrencia"
                    type="number"
                    hint="Vacío = en todas las ocurrencias."
                  />
                </div>
              )}
              <DraftCitations control={control} name="conciliationCitations" />
            </Group>
          )}

          <Group title="Fundamento y origen">
            <DraftTextarea
              control={control}
              name="basis"
              label="Fundamento en texto"
              hint="Opcional. Útil en las reglas definidas por el administrador, que no tienen citas."
              maxLength={FINE_LIMITS.basis}
            />
            <DraftCitations control={control} name="citations" empty="Sin citas a los documentos." />
            {origin === "AGENT" ? (
              <OriginToggle control={control} />
            ) : (
              <p className="text-xs text-ink-soft">Regla definida por el administrador.</p>
            )}
          </Group>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <Button type="submit" form="fine-rule-form">
            Guardar regla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Una regla del agente sin cita válida solo se confirma si el administrador la asume como propia. */
function OriginToggle({ control }: { control: DraftControl }) {
  return (
    <DraftSelect
      control={control}
      name="origin"
      label="Origen"
      choices={[
        { value: "AGENT", label: "Propuesta por el agente (con cita)" },
        { value: "ADMINISTRATOR", label: "Asumirla como propia (definida por el administrador)" },
      ]}
    />
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="border-b border-line pb-1 text-sm font-semibold text-navy">{title}</h3>
      {children}
    </section>
  );
}
