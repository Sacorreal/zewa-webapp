"use client";

import { type Control, Controller, type FieldErrors, type UseFormRegister, useWatch } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { RELATION_LABELS } from "@/domains/properties/content/property-labels";
import { PropertyUnitSelect } from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { INCIDENT_TIME_LABELS, REPORT_SOURCE_LABELS } from "../content/psc-labels";
import { INCIDENT_TIME_KINDS, type PscUnit, REPORT_SOURCES } from "../types/psc-case.types";
import { AFFECTED_PARTY_MODES, type AffectedPartyMode, type RegisterPscCaseInput } from "../validations/psc-case.schema";

interface FieldsProps {
  control: Control<RegisterPscCaseInput>;
  register: UseFormRegister<RegisterPscCaseInput>;
  errors: FieldErrors<RegisterPscCaseInput>;
}

function RadioGroup<T extends string>({
  legend,
  name,
  options,
  labels,
  register,
}: {
  legend: string;
  name: "timeKind" | "affectedMode";
  options: readonly T[];
  labels: Record<T, string>;
  register: UseFormRegister<RegisterPscCaseInput>;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {options.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm">
            <input type="radio" value={option} className="accent-petrol" {...register(name)} />
            {labels[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Fecha y hora del hecho: exacta, franja o no determinada. */
export function IncidentTimeFields({ control, register, errors }: FieldsProps) {
  const kind = useWatch({ control, name: "timeKind" });
  return (
    <div className="flex flex-col gap-4">
      <FormField id="psc-occurred-on" label="Fecha del hecho" error={errors.occurredOn?.message}>
        <Input
          {...fieldA11y("psc-occurred-on", errors.occurredOn?.message)}
          type="date"
          className="w-fit"
          {...register("occurredOn")}
        />
      </FormField>
      <RadioGroup
        legend="Hora"
        name="timeKind"
        options={INCIDENT_TIME_KINDS}
        labels={INCIDENT_TIME_LABELS}
        register={register}
      />
      {kind !== "UNKNOWN" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="psc-time-from"
            label={kind === "RANGE" ? "Desde" : "Hora del hecho"}
            error={errors.timeFrom?.message}
          >
            <Input {...fieldA11y("psc-time-from", errors.timeFrom?.message)} type="time" {...register("timeFrom")} />
          </FormField>
          {kind === "RANGE" && (
            <FormField id="psc-time-to" label="Hasta" error={errors.timeTo?.message}>
              <Input {...fieldA11y("psc-time-to", errors.timeTo?.message)} type="time" {...register("timeTo")} />
            </FormField>
          )}
        </div>
      )}
    </div>
  );
}

const REPORT_SOURCE_CHOICES = REPORT_SOURCES.map((value) => ({ value, label: REPORT_SOURCE_LABELS[value] }));

/**
 * Quién reporta: la calidad es obligatoria y es lo único que aparece en los
 * documentos; nombre, unidad y contacto son datos internos opcionales.
 */
export function ReporterFields({ control, register, errors }: FieldsProps) {
  const source = useWatch({ control, name: "reportSource" });
  return (
    <div className="flex flex-col gap-4">
      <FormField id="psc-report-source" label="Quién reporta el hecho" error={errors.reportSource?.message}>
        <Controller
          control={control}
          name="reportSource"
          render={({ field }) => (
            <ChoiceSelect
              id="psc-report-source"
              choices={REPORT_SOURCE_CHOICES}
              value={field.value}
              onChange={field.onChange}
              placeholder="Elegir la fuente"
              error={errors.reportSource?.message}
            />
          )}
        />
      </FormField>
      {source === "OTHER" && (
        <FormField id="psc-report-source-other" label="¿Cuál?" error={errors.reportSourceOther?.message}>
          <Input
            {...fieldA11y("psc-report-source-other", errors.reportSourceOther?.message)}
            {...register("reportSourceOther")}
          />
        </FormField>
      )}
      <p className="text-xs text-ink-soft">
        Datos internos de quien reporta (opcionales). No aparecen en ningún documento del proceso: los documentos solo
        mencionan su calidad (Ley 1581 de 2012).
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="psc-reporter-name" label="Nombre" error={errors.reporterName?.message}>
          <Input {...fieldA11y("psc-reporter-name", errors.reporterName?.message)} {...register("reporterName")} />
        </FormField>
        <FormField id="psc-reporter-contact" label="Contacto" error={errors.reporterContact?.message}>
          <Input
            {...fieldA11y("psc-reporter-contact", errors.reporterContact?.message)}
            {...register("reporterContact")}
          />
        </FormField>
      </div>
      <Controller
        control={control}
        name="reporterUnit"
        render={({ field }) => (
          <PropertyUnitSelect idPrefix="psc-reporter-unit" value={field.value} onChange={field.onChange} />
        )}
      />
    </div>
  );
}

const AFFECTED_MODE_LABELS: Record<AffectedPartyMode, string> = {
  NONE: "No hay parte afectada identificada",
  CENSUS: "Persona del censo",
  MANUAL: "Otra persona",
};

/** Parte afectada: del censo (unidad + persona) o escrita a mano con su correo. */
export function AffectedPartyFields({
  control,
  register,
  errors,
  occupants,
  affectedUnit,
  onAffectedUnitChange,
  currentPartyName,
}: FieldsProps & {
  occupants: PscUnit["occupants"] | undefined;
  /** Solo filtra las personas del censo: no se guarda. */
  affectedUnit: UnitSelection | null;
  onAffectedUnitChange: (selection: UnitSelection | null) => void;
  /** Al editar, la persona registrada (su unidad no se conoce hasta elegirla). */
  currentPartyName: string | null;
}) {
  const mode = useWatch({ control, name: "affectedMode" });
  return (
    <div className="flex flex-col gap-4">
      <RadioGroup
        legend="Parte afectada"
        name="affectedMode"
        options={AFFECTED_PARTY_MODES}
        labels={AFFECTED_MODE_LABELS}
        register={register}
      />
      {mode === "CENSUS" && (
        <>
          <PropertyUnitSelect idPrefix="psc-affected-unit" value={affectedUnit} onChange={onAffectedUnitChange} />
          <FormField
            id="psc-affected-person"
            label="Persona"
            hint={currentPartyName && !affectedUnit ? `Registrada: ${currentPartyName}.` : undefined}
            error={errors.affectedPartyMembershipId?.message}
          >
            <Controller
              control={control}
              name="affectedPartyMembershipId"
              render={({ field }) => (
                <ChoiceSelect
                  id="psc-affected-person"
                  choices={(occupants ?? []).map(({ membershipId, name, relation }) => ({
                    value: membershipId,
                    label: `${name} (${RELATION_LABELS[relation].singular.toLowerCase()})`,
                  }))}
                  value={field.value || null}
                  onChange={field.onChange}
                  placeholder={affectedUnit?.propertyId ? "Elegir a la persona" : "Primero elige la unidad"}
                  disabled={!occupants?.length}
                  error={errors.affectedPartyMembershipId?.message}
                />
              )}
            />
          </FormField>
        </>
      )}
      {mode === "MANUAL" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="psc-affected-name" label="Nombre" error={errors.affectedPartyName?.message}>
            <Input
              {...fieldA11y("psc-affected-name", errors.affectedPartyName?.message)}
              {...register("affectedPartyName")}
            />
          </FormField>
          <FormField
            id="psc-affected-email"
            label="Correo"
            hint="Para comunicarle las decisiones del proceso."
            error={errors.affectedPartyEmail?.message}
          >
            <Input
              {...fieldA11y("psc-affected-email", errors.affectedPartyEmail?.message, "Para comunicarle las decisiones del proceso.")}
              type="email"
              {...register("affectedPartyEmail")}
            />
          </FormField>
        </div>
      )}
    </div>
  );
}
