"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { FormActions, FormSection } from "@/components/shared/form-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { todayInColombia } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SESSION_KIND_LABELS } from "../content/council-session-labels";
import { useCreateCouncilSession } from "../hooks/use-council-sessions.hooks";
import { COUNCIL_SESSION_KINDS, type ConvocationRecipient } from "../types/council-sessions.types";
import { type CouncilSessionFormInput, councilSessionFormSchema } from "../validations/council-session.schema";
import { ConvocationFields } from "./convocation-fields";

const KIND_CHOICES = COUNCIL_SESSION_KINDS.map((value) => ({ value, label: SESSION_KIND_LABELS[value] }));

const CONVENE_OPTIONS = [
  {
    value: true,
    label: "Sí, enviar convocatoria",
    description: "Se notifica a los miembros del consejo y se registra quién asistirá.",
  },
  {
    value: false,
    label: "No, ir a cargar el acta",
    description: "La sesión queda en espera del acta, sin enviar correos.",
  },
] as const;

const recipientsSummary = (recipients: readonly ConvocationRecipient[]) =>
  recipients.length === 1
    ? `Se enviará a 1 miembro del consejo: ${recipients[0].memberName}.`
    : `Se enviará a ${recipients.length} miembros del consejo: ${recipients.map(({ memberName }) => memberName).join(", ")}.`;

/** Nueva sesión del Consejo: tipo, fecha y hora y, si se quiere, la convocatoria. */
export function CouncilSessionForm({ recipients }: { recipients: readonly ConvocationRecipient[] }) {
  const create = useCreateCouncilSession();
  const [pending, setPending] = useState<CouncilSessionFormInput | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CouncilSessionFormInput>({
    resolver: zodResolver(councilSessionFormSchema),
    defaultValues: {
      kind: "ORDINARY",
      heldAt: "",
      convene: true,
      modality: "IN_PERSON",
      location: "",
      meetingUrl: "",
      purpose: "",
    },
  });
  const convene = useWatch({ control, name: "convene" });
  const modality = useWatch({ control, name: "modality" });
  const busy = create.isPending || create.isSuccess;
  const noRecipients = convene && recipients.length === 0;

  function submit(values: CouncilSessionFormInput) {
    if (values.convene) setPending(values);
    else create.mutate(values);
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex max-w-3xl flex-col gap-6">
      <FormSection title="Datos de la sesión">
        <FormAlert message={create.error?.message} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="session-kind" label="Tipo de sesión" error={errors.kind?.message}>
            <Controller
              control={control}
              name="kind"
              render={({ field }) => (
                <ChoiceSelect
                  id="session-kind"
                  choices={KIND_CHOICES}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Elegir tipo"
                  error={errors.kind?.message}
                  disabled={busy}
                />
              )}
            />
          </FormField>
          <FormField
            id="session-held-at"
            label="Fecha y hora (hora de Colombia)"
            error={errors.heldAt?.message}
            hint="No se registran sesiones pasadas."
          >
            <Input
              {...fieldA11y("session-held-at", errors.heldAt?.message, "No se registran sesiones pasadas.")}
              type="datetime-local"
              min={`${todayInColombia()}T00:00`}
              disabled={busy}
              {...register("heldAt")}
            />
          </FormField>
        </div>
        <Controller
          control={control}
          name="convene"
          render={({ field }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium text-navy">¿Enviar convocatoria?</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {CONVENE_OPTIONS.map((option) => (
                  <label
                    key={String(option.value)}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-card border border-line p-3 text-sm",
                      field.value === option.value && "border-petrol bg-sage/40",
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      className="mt-1 accent-petrol"
                      checked={field.value === option.value}
                      disabled={busy}
                      onChange={() => field.onChange(option.value)}
                    />
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium text-navy">{option.label}</span>
                      <span className="text-ink-soft">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        />
      </FormSection>

      {convene && (
        <FormSection title="Convocatoria">
          {noRecipients ? (
            <FormAlert message="Ningún miembro del consejo ha aceptado su nombramiento: no hay a quién convocar." />
          ) : (
            <p className="text-sm text-ink-soft">{recipientsSummary(recipients)}</p>
          )}
          <ConvocationFields
            control={control}
            register={register}
            errors={errors}
            modality={modality}
            disabled={busy}
          />
        </FormSection>
      )}

      <FormActions cancelHref={TENANT_ROUTES.councilSessions}>
        <Button type="submit" disabled={busy || noRecipients}>
          {create.isPending ? "Creando…" : convene ? "Crear y convocar" : "Crear sesión"}
        </Button>
      </FormActions>

      <ConfirmationDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title="Enviar la convocatoria"
        description={`${recipientsSummary(recipients)} Cada uno recibirá el correo con la invitación de calendario.`}
        confirmLabel="Enviar convocatoria"
        pending={create.isPending}
        onConfirm={() => pending && create.mutate(pending, { onSettled: () => setPending(null) })}
      />
    </form>
  );
}
