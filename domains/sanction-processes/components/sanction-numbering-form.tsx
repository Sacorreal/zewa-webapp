"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SANCTION_TYPE_INFO, sanctionTypeLabel } from "../content/sanction-labels";
import { useConfigureSanctionNumbering } from "../hooks/use-sanction-numbering.hooks";
import type { SanctionNumbering } from "../types/sanction-process.types";
import { MAX_SANCTION_NUMBER, sanctionNumberingSchema } from "../validations/sanction-process.schema";

type NumberingSchema = ReturnType<typeof sanctionNumberingSchema>;
type NumberingValues = z.input<NumberingSchema>;
type NumberingOutput = z.output<NumberingSchema>;

/**
 * Consecutivo inicial de un tipo para el año en curso: desde 1 o desde un número
 * específico. Nunca por debajo de lo ya asignado (lo garantiza zewa-api).
 */
export function SanctionNumberingForm({ numbering }: { numbering: SanctionNumbering }) {
  const { type, year, lastNumber, nextNumber } = numbering;
  const started = lastNumber > 0;
  const idPrefix = `numbering-${type.toLowerCase()}`;
  const configure = useConfigureSanctionNumbering();
  const [pending, setPending] = useState<number | null>(null);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NumberingValues, unknown, NumberingOutput>({
    resolver: zodResolver(sanctionNumberingSchema(lastNumber)),
    values: { mode: started ? "CUSTOM" : "FROM_ONE", nextNumber: String(nextNumber) },
  });
  const custom = useWatch({ control, name: "mode" }) === "CUSTOM";
  const numberId = `${idPrefix}-next`;
  const numberError = errors.nextNumber?.message;

  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">{sanctionTypeLabel(type)}</h2>
        <p className="text-sm text-ink-soft">{SANCTION_TYPE_INFO[type].description}</p>
      </header>

      <dl className="grid grid-cols-2 gap-4 rounded-card bg-subtle px-4 py-3 text-sm">
        <div>
          <dt className="text-ink-soft">Último consecutivo {year}</dt>
          <dd className="font-semibold text-navy tabular-nums">{started ? lastNumber : "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Próximo consecutivo</dt>
          <dd className="font-semibold text-navy tabular-nums">{nextNumber}</dd>
        </div>
      </dl>

      <form
        noValidate
        onSubmit={handleSubmit((values) => setPending(values.nextNumber))}
        className="flex flex-col gap-4"
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-navy">¿Desde qué número inicia?</legend>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" value="FROM_ONE" disabled={started} {...register("mode")} />
            Desde cero: el primer proceso del año tendrá el consecutivo 1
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
              max={MAX_SANCTION_NUMBER}
              className="max-w-48"
              {...register("nextNumber")}
            />
          </FormField>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={configure.isPending}>
            Guardar configuración
          </Button>
        </div>
      </form>

      <ConfirmationDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={`¿Iniciar ${sanctionTypeLabel(type)} en el consecutivo ${pending ?? ""}?`}
        description={`El próximo proceso de este tipo en ${year} tendrá el consecutivo ${pending ?? ""}. Los procesos ya creados conservan su identificador y no podrás volver a un número menor.`}
        confirmLabel="Guardar configuración"
        pending={configure.isPending}
        onConfirm={() =>
          pending !== null &&
          configure.mutate({ type, nextNumber: pending }, { onSuccess: () => setPending(null) })
        }
      />
    </section>
  );
}
