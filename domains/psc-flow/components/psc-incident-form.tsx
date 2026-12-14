"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PropertyUnitSelect } from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { OFFENDER_CAPACITY_LABELS } from "../content/psc-labels";
import { usePscUnit, useRegisterPscCase, useUpdatePscCase } from "../hooks/use-psc-cases.hooks";
import { OFFENDER_CAPACITIES, type PscCase } from "../types/psc-case.types";
import {
  EMPTY_INCIDENT,
  incidentValuesOf,
  PSC_LIMITS,
  type RegisterPscCaseInput,
  registerPscCaseSchema,
} from "../validations/psc-case.schema";
import { AffectedPartyFields, IncidentTimeFields, ReporterFields } from "./psc-incident-fields";
import { PscUnitSummary } from "./psc-unit-summary";

const NOT_SUCCESSIVE = "NONE";
const NO_BREACHED_AGREEMENT = "NONE";

const OFFENDER_CHOICES = OFFENDER_CAPACITIES.map((value) => ({ value, label: OFFENDER_CAPACITY_LABELS[value] }));

type PscIncidentFormProps = { cancelHref: string } & (
  | { mode: "create" }
  | { mode: "edit"; sanctionCase: PscCase }
);

/**
 * Registro del hecho de convivencia (paso 5.1): unidad, modo, tiempo y lugar,
 * quién reporta, presunto infractor, parte afectada y multa sucesiva. Las
 * pruebas se cargan después, en la ficha del proceso en REGISTRO.
 */
export function PscIncidentForm(props: PscIncidentFormProps) {
  const editing = props.mode === "edit" ? props.sanctionCase : null;
  const register = useRegisterPscCase();
  const update = useUpdatePscCase(editing?.process.id ?? "");
  const mutation = editing ? update : register;
  const [affectedUnit, setAffectedUnit] = useState<UnitSelection | null>(null);

  const form = useForm<RegisterPscCaseInput>({
    resolver: zodResolver(registerPscCaseSchema),
    defaultValues: editing
      ? { ...incidentValuesOf(editing), unit: { propertyId: editing.process.propertyId, section: null, unit: "" } }
      : { ...EMPTY_INCIDENT, unit: null },
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;
  const unit = useWatch({ control, name: "unit" });
  const propertyId = unit?.propertyId || null;
  const unitData = usePscUnit(propertyId);
  const affected = usePscUnit(affectedUnit?.propertyId || null);
  const blocked = Boolean(unitData.data && !unitData.data.requirements.ready);
  const fields = { control, register: form.register, errors };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      className="flex max-w-3xl flex-col gap-6"
    >
      <FormSection title="Unidad">
        {editing ? (
          <p className="text-sm">
            <span className="font-medium text-navy">{editing.unitLocation}</span>
            <span className="text-ink-soft"> · la unidad no se cambia: si el hecho fue en otra, anula este proceso.</span>
          </p>
        ) : (
          <Controller
            control={control}
            name="unit"
            render={({ field }) => (
              <PropertyUnitSelect
                idPrefix="psc-unit"
                value={field.value}
                onChange={(selection) => {
                  field.onChange(selection);
                  form.setValue("previousProcessId", "");
                  form.setValue("breachedAgreementProcessId", "");
                }}
                error={errors.unit?.message}
              />
            )}
          />
        )}
        {propertyId &&
          (unitData.data ? (
            <PscUnitSummary
              propertyId={propertyId}
              monthlyFee={unitData.data.monthlyFee}
              respondents={unitData.data.respondents}
            />
          ) : unitData.isError ? (
            <p className="text-sm text-destructive">{unitData.error.message}</p>
          ) : (
            <Skeleton className="h-24" />
          ))}
      </FormSection>

      <FormSection title="Modo, tiempo y lugar">
        <WritingGuide />
        <IncidentTimeFields {...fields} />
        <FormField
          id="psc-place"
          label="Lugar exacto"
          hint="Por ejemplo: balcón del apartamento, parqueadero de visitantes, piscina."
          error={errors.place?.message}
        >
          <Input {...fieldA11y("psc-place", errors.place?.message)} {...form.register("place")} />
        </FormField>
        <FormField
          id="psc-description"
          label="Descripción del hecho"
          hint={`Qué ocurrió, cómo y con qué efecto. Hasta ${PSC_LIMITS.description} caracteres.`}
          error={errors.description?.message}
        >
          <Textarea
            {...fieldA11y("psc-description", errors.description?.message)}
            rows={6}
            {...form.register("description")}
          />
        </FormField>
      </FormSection>

      <FormSection title="Quién reporta">
        <ReporterFields {...fields} />
      </FormSection>

      <FormSection title="Presunto infractor y parte afectada">
        <FormField id="psc-offender" label="Calidad del presunto infractor" error={errors.offenderCapacity?.message}>
          <Controller
            control={control}
            name="offenderCapacity"
            render={({ field }) => (
              <ChoiceSelect
                id="psc-offender"
                choices={OFFENDER_CHOICES}
                value={field.value}
                onChange={field.onChange}
                placeholder="Elegir la calidad"
                error={errors.offenderCapacity?.message}
              />
            )}
          />
        </FormField>
        <AffectedPartyFields
          {...fields}
          occupants={affected.data?.occupants}
          affectedUnit={affectedUnit}
          onAffectedUnitChange={(selection) => {
            setAffectedUnit(selection);
            form.setValue("affectedPartyMembershipId", "");
          }}
          currentPartyName={editing?.incident.affectedParty?.membershipId ? editing.incident.affectedParty.name : null}
        />
      </FormSection>

      <FormSection title="Multa sucesiva">
        <FormField
          id="psc-previous"
          label="Proceso anterior por el que persiste la conducta (opcional)"
          hint="Solo procesos de convivencia en firme de esta unidad."
          error={errors.previousProcessId?.message}
        >
          <Controller
            control={control}
            name="previousProcessId"
            render={({ field }) => (
              <ChoiceSelect
                id="psc-previous"
                choices={[
                  { value: NOT_SUCCESSIVE, label: "No es una multa sucesiva" },
                  ...(unitData.data?.previousCases ?? []).map(({ id, code }) => ({ value: id, label: code })),
                ]}
                value={field.value || NOT_SUCCESSIVE}
                onChange={(value) => field.onChange(value === NOT_SUCCESSIVE ? "" : value)}
                placeholder={propertyId ? "No es una multa sucesiva" : "Primero elige la unidad"}
                disabled={!unitData.data?.previousCases.length}
                hint="Solo procesos de convivencia en firme de esta unidad."
              />
            )}
          />
        </FormField>
      </FormSection>

      <FormSection title="Acuerdo conciliado incumplido">
        <FormField
          id="psc-breached"
          label="Expediente conciliado cuyo acuerdo se incumplió (opcional)"
          hint="Solo procesos de esta unidad cerrados por acuerdo de conciliación. Según la tabla, el incumplimiento puede eximir de una nueva conciliación."
          error={errors.breachedAgreementProcessId?.message}
        >
          <Controller
            control={control}
            name="breachedAgreementProcessId"
            render={({ field }) => (
              <ChoiceSelect
                id="psc-breached"
                choices={[
                  { value: NO_BREACHED_AGREEMENT, label: "No incumple un acuerdo" },
                  ...(unitData.data?.conciliatedCases ?? []).map(({ id, code }) => ({ value: id, label: code })),
                ]}
                value={field.value || NO_BREACHED_AGREEMENT}
                onChange={(value) => field.onChange(value === NO_BREACHED_AGREEMENT ? "" : value)}
                placeholder={propertyId ? "No incumple un acuerdo" : "Primero elige la unidad"}
                disabled={!unitData.data?.conciliatedCases.length}
              />
            )}
          />
        </FormField>
      </FormSection>

      <FormActions cancelHref={props.cancelHref}>
        <Button type="submit" disabled={mutation.isPending || blocked}>
          {mutation.isPending ? "Guardando…" : editing ? "Guardar cambios" : "Registrar hecho"}
        </Button>
      </FormActions>
    </form>
  );
}

/** Guía para describir el hecho con modo, tiempo y lugar. */
function WritingGuide() {
  return (
    <div className="flex flex-col gap-2 rounded-card bg-subtle px-4 py-3 text-sm">
      <p className="font-medium text-navy">Describe el hecho con modo, tiempo y lugar</p>
      <p className="text-ink-soft">
        <span className="font-medium text-destructive">Incorrecto:</span> «El residente hizo mucho ruido».
      </p>
      <p className="text-ink-soft">
        <span className="font-medium text-petrol">Correcto:</span> «El 18 de noviembre, entre la 1:00 y las 3:00 a. m.,
        desde el balcón del apartamento se escuchó música a alto volumen; el vigilante dejó constancia en la minuta,
        folio 23».
      </p>
    </div>
  );
}
