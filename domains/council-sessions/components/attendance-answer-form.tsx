"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleX } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ANSWER_LABELS } from "../content/council-session-labels";
import { ATTENDANCE_ANSWERS, type AttendanceAnswer } from "../types/council-sessions.types";
import {
  ATTENDANCE_COMMENT_MAX_LENGTH,
  type AttendanceAnswerInput,
  attendanceAnswerSchema,
} from "../validations/council-session.schema";

const ANSWER_ICONS = { ACCEPTED: CircleCheck, DECLINED: CircleX } as const;

interface AttendanceAnswerFormProps {
  idPrefix: string;
  /** Respuesta actual o sugerida (p. ej. el botón del correo); el miembro la confirma al enviar. */
  initialResponse?: AttendanceAnswer | null;
  initialComment?: string | null;
  pending: boolean;
  error?: string;
  submitLabel: string;
  onSubmit: (values: AttendanceAnswerInput) => void;
}

/** «Asistiré» / «No asistiré» con comentario opcional (sesión iniciada y enlace del correo). */
export function AttendanceAnswerForm({
  idPrefix,
  initialResponse,
  initialComment,
  pending,
  error,
  submitLabel,
  onSubmit,
}: AttendanceAnswerFormProps) {
  const commentId = `${idPrefix}-comment`;
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AttendanceAnswerInput>({
    resolver: zodResolver(attendanceAnswerSchema),
    defaultValues: {
      response: initialResponse ?? undefined,
      comment: initialComment ?? "",
    },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormAlert message={error} />
      <Controller
        control={control}
        name="response"
        render={({ field }) => (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-navy">¿Asistirás a la sesión?</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              {ATTENDANCE_ANSWERS.map((answer) => {
                const Icon = ANSWER_ICONS[answer];
                const selected = field.value === answer;
                return (
                  <button
                    key={answer}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={pending}
                    onClick={() => field.onChange(answer)}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-card border border-line px-4 py-3 text-sm font-medium text-navy transition-colors",
                      selected && answer === "ACCEPTED" && "border-petrol bg-sage text-petrol",
                      selected && answer === "DECLINED" && "border-destructive bg-destructive/10 text-destructive",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {ANSWER_LABELS[answer]}
                  </button>
                );
              })}
            </div>
            {errors.response?.message && (
              <p role="alert" className="text-xs text-destructive">
                {errors.response.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <FormField id={commentId} label="Comentario (opcional)" error={errors.comment?.message}>
        <Textarea
          {...fieldA11y(commentId, errors.comment?.message)}
          rows={3}
          maxLength={ATTENDANCE_COMMENT_MAX_LENGTH}
          disabled={pending}
          {...register("comment")}
        />
      </FormField>
      <Button type="submit" disabled={pending}>
        {pending ? "Enviando…" : submitLabel}
      </Button>
    </form>
  );
}
