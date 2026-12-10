"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { IPA_FINE_UNIT_LABELS, ipaFineWording } from "../content/sanction-settings-labels";
import { useUpdateIpaFineSetting } from "../hooks/use-sanction-settings.hooks";
import type { IpaFineSettingView, IpaFineUnit } from "../types/sanction-settings.types";
import {
  IPA_FINE_LIMITS,
  type IpaFineSettingInput,
  type IpaFineSettingOutput,
  ipaFineSettingSchema,
} from "../validations/sanction-settings.schema";

const UNITS = Object.keys(IPA_FINE_UNIT_LABELS) as IpaFineUnit[];

/**
 * Valor de la sanción IPA ([EQUIVALENCIA SANCION]) y su fundamento. Se usa
 * cuando no hay tabla de tasación confirmada para la asamblea o el conjunto.
 */
export function IpaFineSettingForm({ view, canManage }: { view: IpaFineSettingView; canManage: boolean }) {
  const update = useUpdateIpaFineSetting();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<IpaFineSettingInput, unknown, IpaFineSettingOutput>({
    resolver: zodResolver(ipaFineSettingSchema),
    values: {
      unit: view.setting?.unit ?? "INSTALLMENTS",
      value: String(view.setting?.value ?? 1),
      basis: view.setting?.basis ?? "",
    },
  });
  const unit = useWatch({ control, name: "unit" });
  const limits = IPA_FINE_LIMITS[unit];

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => update.mutate(values))}
      className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <header>
        <h2 className="type-h4 text-navy">Valor de la sanción IPA</h2>
        <p className="text-sm text-ink-soft">
          {view.setting
            ? `Vigente: ${ipaFineWording(view.setting)}.`
            : "Sin configurar: sin este valor ni tabla de tasación confirmada, los procesos IPA no se pueden tasar."}
        </p>
        <p className="mt-1 text-xs text-ink-soft">
          Es el valor de respaldo: si hay una{" "}
          <Link href={TENANT_ROUTES.fineSchedule} className="font-medium text-petrol hover:underline">
            tabla de tasación
          </Link>{" "}
          confirmada para la asamblea o el conjunto, se usa su regla IPA.
        </p>
      </header>
      <fieldset className="flex flex-col gap-2" disabled={!canManage}>
        <legend className="mb-1 text-sm font-medium">Se expresa en</legend>
        {UNITS.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input type="radio" value={option} className="accent-petrol" {...register("unit")} />
            {IPA_FINE_UNIT_LABELS[option]}
          </label>
        ))}
      </fieldset>
      <FormField
        id="ipa-fine-value"
        label={unit === "INSTALLMENTS" ? "Número de cuotas" : "Porcentaje (%)"}
        hint={`Entre ${limits.min} y ${limits.max}.`}
        error={errors.value?.message}
      >
        <Input
          {...fieldA11y("ipa-fine-value", errors.value?.message)}
          type="number"
          inputMode="numeric"
          min={limits.min}
          max={limits.max}
          disabled={!canManage}
          {...register("value")}
        />
      </FormField>
      <FormField
        id="ipa-fine-basis"
        label="Fundamento"
        hint="Documento, artículo y numeral del reglamento que establece el valor. Aparece en la resolución."
        error={errors.basis?.message}
      >
        <Textarea {...fieldA11y("ipa-fine-basis", errors.basis?.message)} rows={3} disabled={!canManage} {...register("basis")} />
      </FormField>
      {canManage && (
        <Button type="submit" className="w-fit" disabled={update.isPending || !isDirty}>
          {update.isPending ? "Guardando…" : "Guardar valor"}
        </Button>
      )}
    </form>
  );
}
