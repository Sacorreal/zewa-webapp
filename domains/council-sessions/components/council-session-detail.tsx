import { ArrowLeft, FileSignature } from "lucide-react";
import Link from "next/link";
import { SectionHeader } from "@/components/layout/section-header";
import { Fact } from "@/components/shared/fact";
import { StatusPill } from "@/components/shared/status-pill";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { MODALITY_LABELS, SESSION_KIND_LABELS, SESSION_STATUS_LABELS } from "../content/council-session-labels";
import type { CouncilSessionDetail as CouncilSessionDetailData } from "../types/council-sessions.types";
import { CancelSessionButton } from "./cancel-session-button";
import { InviteeResponsesTable } from "./invitee-responses-table";
import { MinutesPanel } from "./minutes-panel";
import { MyAttendanceResponse } from "./my-attendance-response";
import { SessionHistory } from "./session-history";
import { SessionStages } from "./session-stages";

interface CouncilSessionDetailProps {
  session: CouncilSessionDetailData;
  /** Gestión de sesiones (solo el Consejo): cancelar y reenviar. */
  canManage: boolean;
}

/** Expediente de la sesión por etapas: convocatoria y respuestas, acta; las firmas llegan después. */
export function CouncilSessionDetail({ session, canManage }: CouncilSessionDetailProps) {
  const convened = session.status === "CONVENED";
  const { convocation, attendance } = session;

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        leading={
          <Link
            href={TENANT_ROUTES.councilSessions}
            className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Sesiones del consejo
          </Link>
        }
        title={`Sesión ${SESSION_KIND_LABELS[session.kind].toLowerCase()} del ${formatDateTime(session.heldAt)}`}
        description={session.createdByName ? `Registrada por ${session.createdByName}.` : undefined}
        actions={canManage && convened && <CancelSessionButton sessionId={session.id} />}
      />
      <SessionStages status={session.status} convened={session.convened} />

      <section className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-4 sm:p-6">
        <Fact label="Tipo">{SESSION_KIND_LABELS[session.kind]}</Fact>
        <Fact label="Fecha y hora">{formatDateTime(session.heldAt)}</Fact>
        <Fact label="Estado">
          <StatusPill {...SESSION_STATUS_LABELS[session.status]} />
        </Fact>
        <Fact label="Acta">{session.minutesCode ?? "Sin cargar"}</Fact>
      </section>

      {session.status === "CANCELLED" && (
        <p className="rounded-card border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Sesión cancelada el {formatDateTime(session.cancelledAt)}. Motivo: {session.cancellationReason}
        </p>
      )}

      {convocation && (
        <section className="flex flex-col gap-4">
          <SectionHeader
            title="Convocatoria"
            description={`Enviada el ${formatDateTime(convocation.sentAt)}${
              attendance
                ? ` · ${attendance.accepted} asistirán, ${attendance.declined} no asistirán y ${attendance.pending} sin responder.`
                : ""
            }`}
          />
          <div className="grid gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:grid-cols-3 sm:p-6">
            <Fact label="Modalidad">{MODALITY_LABELS[convocation.modality]}</Fact>
            <Fact label={convocation.meetingUrl ? "Enlace de la reunión" : "Lugar"}>
              {convocation.meetingUrl ? (
                <a
                  href={convocation.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-petrol hover:underline"
                >
                  {convocation.meetingUrl}
                </a>
              ) : (
                convocation.location
              )}
            </Fact>
            <div className="sm:col-span-3">
              <Fact label="Objeto de la sesión">
                <span className="whitespace-pre-line font-normal text-ink">{convocation.purpose}</span>
              </Fact>
            </div>
          </div>
          {session.myInvitee && session.attendanceOpen && (
            <MyAttendanceResponse sessionId={session.id} invitee={session.myInvitee} />
          )}
          <InviteeResponsesTable
            sessionId={session.id}
            invitees={session.invitees}
            canResend={canManage && session.attendanceOpen}
          />
        </section>
      )}

      {(session.status !== "CANCELLED" || session.minutes) && <MinutesPanel session={session} canManage={canManage} />}

      {session.status !== "CANCELLED" && (
        <section className="flex items-start gap-3 rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
          <FileSignature className="mt-0.5 size-4 shrink-0 text-petrol" aria-hidden="true" />
          <p>Firmas: la solicitud y la recolección de firmas del acta estarán disponibles próximamente en esta sesión.</p>
        </section>
      )}

      <SessionHistory entries={session.history} />
    </div>
  );
}
