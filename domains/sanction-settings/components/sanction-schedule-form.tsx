"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/actions/action-result";
import { SCHEDULE_FIELDS } from "../content/sanction-settings-labels";
import { useUpdateSanctionSchedule } from "../hooks/use-sanction-settings.hooks";
import type { SanctionScheduleView } from "../types/sanction-settings.types";
import {
  SCHEDULE_LIMITS,
  type SanctionScheduleInput,
  type SanctionScheduleOutput,
  sanctionScheduleSchema,
} from "../validations/sanction-settings.schema";

const daysWording = (days: number) => `${days} ${days === 1 ? "día hábil" : "días hábiles"}`;

/** Cronograma en solo lectura (lo ve el conjunto; lo edita ZEWA). */
export function SanctionScheduleSummary({ schedule }: { schedule: SanctionScheduleView }) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="type-h4 text-navy">Cronograma</h2>
        <p className="text-sm text-ink-soft">
          Plazos en días hábiles que se fijan en cada expediente al abrirlo.
          {schedule.isDefault ? " Son los valores por defecto." : ""} Para cambiarlos, contacta a ZEWA.
        </p>
      </header>
      <dl className="grid gap-3 sm:grid-cols-2">
        {SCHEDULE_FIELDS.map(({ key, label, hint }) => (
          <div key={key} className="rounded-card bg-subtle px-4 py-3">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="font-semibold text-navy tabular-nums">{daysWording(schedule[key])}</dd>
            <dd className="text-xs text-ink-soft">{hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Edición del cronograma (panel global). */
export function SanctionScheduleForm({
  schedule,
  save,
}: {
  schedule: SanctionScheduleView;
  save: (input: SanctionScheduleOutput) => Promise<ActionResult<SanctionScheduleView>>;
}) {
  const update = useUpdateSanctionSchedule(save);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SanctionScheduleInput, unknown, SanctionScheduleOutput>({
    resolver: zodResolver(sanctionScheduleSchema),
    values: Object.fromEntries(SCHEDULE_FIELDS.map(({ key }) => [key, String(schedule[key])])) as SanctionScheduleInput,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => update.mutate(values))}
      className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <header>
        <h2 className="type-h4 text-navy">Cronograma sancionatorio</h2>
        <p className="text-sm text-ink-soft">
          Días hábiles ({SCHEDULE_LIMITS.min} a {SCHEDULE_LIMITS.max}). Aplican a los expedientes que se abran desde
          ahora; los abiertos conservan los suyos.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SCHEDULE_FIELDS.map(({ key, label, hint }) => {
          const id = `schedule-${key}`;
          const error = errors[key]?.message;
          return (
            <FormField key={key} id={id} label={label} hint={`${hint} Por defecto: ${schedule.defaults[key]}.`} error={error}>
              <Input {...fieldA11y(id, error)} type="number" inputMode="numeric" min={SCHEDULE_LIMITS.min} max={SCHEDULE_LIMITS.max} {...register(key)} />
            </FormField>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={update.isPending || !isDirty}>
          {update.isPending ? "Guardando…" : "Guardar cronograma"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={update.isPending}
          onClick={() =>
            reset(
              Object.fromEntries(
                SCHEDULE_FIELDS.map(({ key }) => [key, String(schedule.defaults[key])]),
              ) as SanctionScheduleInput,
              { keepDefaultValues: true },
            )
          }
        >
          Restablecer valores por defecto
        </Button>
      </div>
    </form>
  );
}
