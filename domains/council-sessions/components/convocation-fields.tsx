"use client";

import { CalendarPlus } from "lucide-react";
import { type Control, Controller, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MODALITY_LABELS } from "../content/council-session-labels";
import { CONVOCATION_MODALITIES, type ConvocationModality } from "../types/council-sessions.types";
import { CONVOCATION_LIMITS, type CouncilSessionFormInput } from "../validations/council-session.schema";

const MODALITY_CHOICES = CONVOCATION_MODALITIES.map((value) => ({ value, label: MODALITY_LABELS[value] }));

interface ConvocationFieldsProps {
  control: Control<CouncilSessionFormInput>;
  register: UseFormRegister<CouncilSessionFormInput>;
  errors: FieldErrors<CouncilSessionFormInput>;
  modality: ConvocationModality;
  disabled?: boolean;
}

/** Modalidad, lugar o enlace de la reunión y objeto de la sesión. */
export function ConvocationFields({ control, register, errors, modality, disabled }: ConvocationFieldsProps) {
  const virtual = modality === "VIRTUAL";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="session-modality" label="Modalidad" error={errors.modality?.message}>
          <Controller
            control={control}
            name="modality"
            render={({ field }) => (
              <ChoiceSelect
                id="session-modality"
                choices={MODALITY_CHOICES}
                value={field.value}
                onChange={field.onChange}
                placeholder="Elegir modalidad"
                error={errors.modality?.message}
                disabled={disabled}
              />
            )}
          />
        </FormField>
        {virtual ? (
          <FormField
            id="session-meeting-url"
            label="Enlace de la reunión virtual"
            error={errors.meetingUrl?.message}
            hint="Debe empezar por https://"
          >
            <Input
              {...fieldA11y("session-meeting-url", errors.meetingUrl?.message, "Debe empezar por https://")}
              type="url"
              inputMode="url"
              placeholder="https://"
              maxLength={CONVOCATION_LIMITS.meetingUrl}
              disabled={disabled}
              {...register("meetingUrl")}
            />
          </FormField>
        ) : (
          <FormField id="session-location" label="Lugar" error={errors.location?.message}>
            <Input
              {...fieldA11y("session-location", errors.location?.message)}
              placeholder="Salón comunal"
              maxLength={CONVOCATION_LIMITS.location}
              disabled={disabled}
              {...register("location")}
            />
          </FormField>
        )}
      </div>
      <FormField
        id="session-purpose"
        label="Objeto de la sesión"
        error={errors.purpose?.message}
        hint="Qué se tratará en la sesión. Se incluye en el correo y en la invitación de calendario."
      >
        <Textarea
          {...fieldA11y(
            "session-purpose",
            errors.purpose?.message,
            "Qué se tratará en la sesión. Se incluye en el correo y en la invitación de calendario.",
          )}
          rows={4}
          maxLength={CONVOCATION_LIMITS.purpose}
          disabled={disabled}
          {...register("purpose")}
        />
      </FormField>
      <p className="flex items-start gap-2 rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
        <CalendarPlus className="mt-0.5 size-4 shrink-0 text-petrol" aria-hidden="true" />
        Cada miembro recibe la convocatoria a su correo, a nombre del conjunto, con una invitación de
        calendario (.ics) adjunta y los botones para confirmar si asistirá.
      </p>
    </div>
  );
}
