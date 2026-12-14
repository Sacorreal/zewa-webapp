"use client";

import { StatusPill } from "@/components/shared/status-pill";
import { formatDateTime } from "@/lib/format";
import { RESPONSE_LABELS } from "../content/council-session-labels";
import { useAnswerMyInvitation } from "../hooks/use-council-sessions.hooks";
import type { Invitee } from "../types/council-sessions.types";
import { AttendanceAnswerForm } from "./attendance-answer-form";

/** El consejero con sesión iniciada responde (o cambia) su asistencia hasta la hora de la sesión. */
export function MyAttendanceResponse({ sessionId, invitee }: { sessionId: string; invitee: Invitee }) {
  const answer = useAnswerMyInvitation(sessionId);
  const current = invitee.response === "PENDING" ? null : invitee.response;

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="type-h4 text-navy">Tu asistencia</h3>
        <span className="flex items-center gap-2 text-sm text-ink-soft">
          <StatusPill {...RESPONSE_LABELS[invitee.response]} />
          {invitee.respondedAt && formatDateTime(invitee.respondedAt)}
        </span>
      </div>
      <p className="text-sm text-ink-soft">Puedes cambiar tu respuesta hasta la hora de la sesión.</p>
      <AttendanceAnswerForm
        idPrefix="my-attendance"
        initialResponse={current}
        initialComment={invitee.comment}
        pending={answer.isPending}
        error={answer.error?.message}
        submitLabel={current ? "Actualizar respuesta" : "Enviar respuesta"}
        onSubmit={(values) => answer.mutate(values)}
      />
    </section>
  );
}
