"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCalendarDate, todayInColombia } from "@/lib/format";
import { useCaseAction } from "../hooks/use-sanction-case.hooks";
import { type MeasureApplicationInput, measureApplicationSchema } from "../validations/sanction-case.schema";

type FieldErrors = Partial<Record<keyof MeasureApplicationInput, string>>;

interface MeasureApplicationPanelProps {
  processId: string;
  measure: string;
  /** Vencimiento de la impugnación judicial: la medida empieza después. */
  judicialDeadline: string | null;
}

/**
 * Paso 5.7: la sanción no pecuniaria con duración quedó en firme. La
 * administración registra sus fechas, que se comunican al sancionado; el
 * expediente se cierra solo al día siguiente de la fecha de fin.
 */
export function MeasureApplicationPanel({ processId, measure, judicialDeadline }: MeasureApplicationPanelProps) {
  const today = todayInColombia();
  const [period, setPeriod] = useState<MeasureApplicationInput>({ startsOn: today, endsOn: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirming, setConfirming] = useState<MeasureApplicationInput | null>(null);
  const record = useCaseAction(processId, "Medida registrada y comunicada al sancionado.");

  function review() {
    const parsed = measureApplicationSchema.safeParse(period);
    if (!parsed.success) {
      const { fieldErrors } = parsed.error.flatten();
      setErrors({ startsOn: fieldErrors.startsOn?.[0], endsOn: fieldErrors.endsOn?.[0] });
      return;
    }
    setErrors({});
    setConfirming(parsed.data);
  }

  const update = (field: keyof MeasureApplicationInput) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setPeriod((current) => ({ ...current, [field]: event.target.value }));

  return (
    <section className="flex flex-col gap-4 rounded-card border border-petrol/30 bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">Aplicación de la medida</h2>
        <p className="text-sm text-ink-soft">
          La sanción quedó en firme. Registre las fechas de inicio y de fin de la medida «{measure}»; se comunicarán al
          sancionado y el expediente se cerrará al día siguiente de la fecha de fin.
          {judicialDeadline && ` La medida debe empezar después del ${formatCalendarDate(judicialDeadline)}.`}
        </p>
      </header>
      <FormAlert message={record.error?.message} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="measure-starts-on" label="Fecha de inicio" error={errors.startsOn}>
          <Input
            type="date"
            {...fieldA11y("measure-starts-on", errors.startsOn)}
            value={period.startsOn}
            onChange={update("startsOn")}
          />
        </FormField>
        <FormField id="measure-ends-on" label="Fecha de fin" error={errors.endsOn}>
          <Input
            type="date"
            min={period.startsOn > today ? period.startsOn : today}
            {...fieldA11y("measure-ends-on", errors.endsOn)}
            value={period.endsOn}
            onChange={update("endsOn")}
          />
        </FormField>
      </div>
      <Button className="w-fit" onClick={review} disabled={record.isPending}>
        Registrar aplicación de la medida
      </Button>
      <ConfirmationDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title="¿Registrar la aplicación de la medida?"
        description={
          confirming
            ? `La medida se aplicará del ${formatCalendarDate(confirming.startsOn)} al ${formatCalendarDate(confirming.endsOn)}. Las fechas no se pueden cambiar después y se comunicarán al sancionado.`
            : ""
        }
        confirmLabel="Registrar"
        pending={record.isPending}
        onConfirm={() =>
          record.mutate(
            { action: "measure-application", input: confirming },
            { onSuccess: () => setConfirming(null) },
          )
        }
      />
    </section>
  );
}
