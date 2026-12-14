"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_YEARLY_NUMBER, yearlyNumberingSchema } from "@/lib/validation/yearly-numbering";
import { type YearlyNumbering, YearlyNumberingSummary } from "./yearly-numbering-summary";

type NumberingSchema = ReturnType<typeof yearlyNumberingSchema>;
type NumberingValues = z.input<NumberingSchema>;
type NumberingOutput = z.output<NumberingSchema>;

/** Textos propios de cada consecutivo (procesos, actas...). */
export interface YearlyNumberingCopy {
  /** Opción «desde cero», p. ej. «el primer proceso del año tendrá el consecutivo 1». */
  fromOneLabel: string;
  /** Cómo se muestra el próximo número (p. ej. el código completo del acta). */
  formatNext?: (nextNumber: number) => string;
  confirmTitle: (nextNumber: number) => string;
  confirmDescription: (nextNumber: number) => string;
}

interface YearlyNumberingFormProps {
  idPrefix: string;
  title: string;
  description: string;
  numbering: YearlyNumbering;
  copy: YearlyNumberingCopy;
  pending: boolean;
  /** Guarda el próximo número; `onDone` cierra la confirmación si salió bien. */
  onConfigure: (nextNumber: number, onDone: () => void) => void;
}

/**
 * Consecutivo inicial del año en curso: desde 1 o desde un número específico.
 * Nunca por debajo de lo ya asignado (lo garantiza zewa-api).
 */
export function YearlyNumberingForm({
  idPrefix,
  title,
  description,
  numbering,
  copy,
  pending,
  onConfigure,
}: YearlyNumberingFormProps) {
  const { lastNumber, nextNumber } = numbering;
  const started = lastNumber > 0;
  const [confirming, setConfirming] = useState<number | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NumberingValues, unknown, NumberingOutput>({
    resolver: zodResolver(yearlyNumberingSchema(lastNumber)),
    values: { mode: started ? "CUSTOM" : "FROM_ONE", nextNumber: String(nextNumber) },
  });
  const custom = useWatch({ control, name: "mode" }) === "CUSTOM";
  const numberId = `${idPrefix}-next`;
  const numberError = errors.nextNumber?.message;

  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">{title}</h2>
        <p className="text-sm text-ink-soft">{description}</p>
      </header>

      <YearlyNumberingSummary numbering={numbering} nextLabel={copy.formatNext?.(nextNumber)} />

      <form
        noValidate
        onSubmit={handleSubmit((values) => setConfirming(values.nextNumber))}
        className="flex flex-col gap-4"
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-navy">¿Desde qué número inicia?</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" value="FROM_ONE" disabled={started} {...register("mode")} />
            Desde cero: {copy.fromOneLabel}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" value="CUSTOM" {...register("mode")} />
            Desde un número específico
          </label>
          {started && (
            <p className="text-xs text-ink-soft">
              Este año ya se asignaron consecutivos: solo puedes continuar desde un número mayor.
            </p>
          )}
        </fieldset>

        {custom && (
          <FormField id={numberId} label="Próximo consecutivo" error={numberError}>
            <Input
              {...fieldA11y(numberId, numberError)}
              type="number"
              inputMode="numeric"
              min={lastNumber + 1}
              max={MAX_YEARLY_NUMBER}
              className="max-w-48"
              {...register("nextNumber")}
            />
          </FormField>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            Guardar configuración
          </Button>
        </div>
      </form>

      <ConfirmationDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={confirming === null ? "" : copy.confirmTitle(confirming)}
        description={confirming === null ? "" : copy.confirmDescription(confirming)}
        confirmLabel="Guardar configuración"
        pending={pending}
        onConfirm={() => confirming !== null && onConfigure(confirming, () => setConfirming(null))}
      />
    </section>
  );
}
