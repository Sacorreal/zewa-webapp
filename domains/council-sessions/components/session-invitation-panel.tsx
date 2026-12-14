"use client";

import { CircleCheck } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { MODALITY_LABELS, RESPONSE_LABELS } from "../content/council-session-labels";
import { useAnswerSessionInvitation } from "../hooks/use-council-sessions.hooks";
import type { AttendanceAnswer, SessionInvitationPreview } from "../types/council-sessions.types";
import { AttendanceAnswerForm } from "./attendance-answer-form";

interface SessionInvitationPanelProps {
  token: string;
  preview: SessionInvitationPreview;
  /** Respuesta del botón del correo: se preselecciona, pero el miembro la confirma. */
  suggested: AttendanceAnswer | null;
}

/** Datos de la sesión y respuesta de asistencia desde el enlace del correo. */
export function SessionInvitationPanel({ token, preview, suggested }: SessionInvitationPanelProps) {
  const answer = useAnswerSessionInvitation();
  const current = preview.response === "PENDING" ? null : preview.response;

  if (answer.isSuccess) {
    const { label } = RESPONSE_LABELS[answer.data.response];
    return (
      <div className="flex items-start gap-3 text-sm text-ink" role="status">
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-medium text-navy">Respuesta registrada: {label}</p>
          <p>Puedes cambiarla desde el mismo enlace del correo hasta la hora de la sesión.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 rounded-card border border-line bg-subtle p-4 text-sm">
        <div>
          <dt className="text-ink-soft">Fecha y hora</dt>
          <dd className="font-medium text-navy">{formatDateTime(preview.heldAt)}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">Modalidad</dt>
          <dd className="font-medium text-navy">{MODALITY_LABELS[preview.modality]}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">{preview.meetingUrl ? "Enlace de la reunión" : "Lugar"}</dt>
          <dd className="break-all font-medium text-navy">
            {preview.meetingUrl ? (
              <a href={preview.meetingUrl} target="_blank" rel="noopener noreferrer" className="text-petrol hover:underline">
                {preview.meetingUrl}
              </a>
            ) : (
              preview.location
            )}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">Objeto de la sesión</dt>
          <dd className="whitespace-pre-line text-navy">{preview.purpose}</dd>
        </div>
        {current && (
          <div>
            <dt className="text-ink-soft">Tu respuesta actual</dt>
            <dd className="text-navy">
              {RESPONSE_LABELS[current].label}
              {preview.respondedAt && ` (${formatDateTime(preview.respondedAt)})`}
            </dd>
          </div>
        )}
      </dl>
      <AttendanceAnswerForm
        idPrefix="session-invitation"
        initialResponse={suggested ?? current}
        initialComment={preview.comment}
        pending={answer.isPending}
        error={answer.error?.message}
        submitLabel={current ? "Actualizar respuesta" : "Enviar respuesta"}
        onSubmit={(values) => answer.mutate({ ...values, token })}
      />
    </div>
  );
}
