"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { SIGNATURE_ANSWER_LABELS, SIGNATURE_CONSENT } from "../content/council-session-labels";
import { SIGNATURE_ANSWERS } from "../types/council-sessions.types";
import {
  SIGNATURE_COMMENT_MAX_LENGTH,
  type SignatureAnswerInput,
  signatureAnswerSchema,
} from "../validations/council-session.schema";

const ANSWER_ICONS = { SIGNED: CircleCheck, NOT_SIGNED: CircleX } as const;

interface MinutesSignatureFormProps {
  idPrefix: string;
  /** Nombre de quien firma, para el texto de la hoja de firmas. */
  memberName: string;
  /** Vista previa de la firma registrada; sin ella, la hoja muestra solo el texto. */
  signaturePreviewUrl: string | null;
  /** Dónde cargar la firma (Mi perfil o el login de residentes). */
  profileHref: string;
  pending: boolean;
  error?: string;
  onSubmit: (values: SignatureAnswerInput) => void;
}

/**
 * «Firmo» / «No firmo» con comentario (obligatorio al no firmar) y
 * confirmación previa, porque la respuesta es definitiva. Lo usan la sesión
 * iniciada y el enlace del correo.
 */
export function MinutesSignatureForm({
  idPrefix,
  memberName,
  signaturePreviewUrl,
  profileHref,
  pending,
  error,
  onSubmit,
}: MinutesSignatureFormProps) {
  const commentId = `${idPrefix}-comment`;
  const [confirming, setConfirming] = useState<SignatureAnswerInput | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignatureAnswerInput>({
    resolver: zodResolver(signatureAnswerSchema),
    defaultValues: { comment: "" },
  });
  const signs = confirming?.answer === "SIGNED";

  return (
    <form noValidate onSubmit={handleSubmit(setConfirming)} className="flex flex-col gap-4">
      <FormAlert message={error} />
      <SignaturePreview memberName={memberName} url={signaturePreviewUrl} profileHref={profileHref} />
      <Controller
        control={control}
        name="answer"
        render={({ field }) => (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-navy">¿Firmas el acta?</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              {SIGNATURE_ANSWERS.map((answer) => {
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
                      selected && answer === "SIGNED" && "border-petrol bg-sage text-petrol",
                      selected && answer === "NOT_SIGNED" && "border-destructive bg-destructive/10 text-destructive",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {SIGNATURE_ANSWER_LABELS[answer]}
                  </button>
                );
              })}
            </div>
            {errors.answer?.message && (
              <p role="alert" className="text-xs text-destructive">
                {errors.answer.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <FormField
        id={commentId}
        label="Comentario"
        hint="Opcional si firmas; obligatorio si no firmas. Aparecerá en la hoja de firmas."
        error={errors.comment?.message}
      >
        <Textarea
          {...fieldA11y(commentId, errors.comment?.message)}
          rows={3}
          maxLength={SIGNATURE_COMMENT_MAX_LENGTH}
          disabled={pending}
          {...register("comment")}
        />
      </FormField>
      <p className="rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink">{SIGNATURE_CONSENT}</p>
      <Button type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar respuesta"}
      </Button>
      <ConfirmationDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={signs ? "Firmar el acta" : "No firmar el acta"}
        description={
          signs
            ? `${SIGNATURE_CONSENT} Tu respuesta es definitiva: no podrás cambiarla.`
            : "Registraremos que no firmas el acta, con tu comentario. Tu respuesta es definitiva: no podrás cambiarla."
        }
        confirmLabel={signs ? "Firmar" : "No firmar"}
        tone={signs ? "default" : "destructive"}
        pending={pending}
        onConfirm={() => {
          if (confirming) onSubmit(confirming);
          setConfirming(null);
        }}
      />
    </form>
  );
}

/** Cómo aparecerá la firma en la hoja: con la imagen registrada o solo con el texto. */
function SignaturePreview({
  memberName,
  url,
  profileHref,
}: {
  memberName: string;
  url: string | null;
  profileHref: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-card border border-line p-4 text-sm">
      <p className="font-medium text-navy">Así aparecerá tu firma en la hoja de firmas</p>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- URL prefirmada temporal del storage privado
        <img src={url} alt={`Firma de ${memberName}`} className="h-16 w-fit object-contain" />
      )}
      <p className="text-ink">Firmado electrónicamente por: {memberName}</p>
      {!url && (
        <p className="text-ink-soft">
          No tienes una imagen de firma registrada: la hoja mostrará solo este texto. Si quieres agregarla,{" "}
          <a href={profileHref} className="text-petrol hover:underline">
            cárgala en «Mi perfil»
          </a>{" "}
          antes de firmar.
        </p>
      )}
    </div>
  );
}
