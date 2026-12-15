import type { Labeled } from "@/components/shared/status-pill";
import type {
  AttendanceAnswer,
  ConvocationModality,
  CouncilSessionKind,
  CouncilSessionStatus,
  InvitationResponse,
  SessionRole,
  SignatureAnswer,
  SignerAnswer,
} from "../types/council-sessions.types";

export const SESSION_KIND_LABELS: Record<CouncilSessionKind, string> = {
  ORDINARY: "Ordinaria",
  EXTRAORDINARY: "Extraordinaria",
};

export const MODALITY_LABELS: Record<ConvocationModality, string> = {
  IN_PERSON: "Presencial",
  VIRTUAL: "Virtual",
};

export const SESSION_STATUS_LABELS: Record<CouncilSessionStatus, Labeled> = {
  CONVENED: { label: "Convocada", tone: "warning" },
  AWAITING_MINUTES: { label: "En espera del acta", tone: "warning" },
  MINUTES_LOADED: { label: "Acta cargada", tone: "neutral" },
  COLLECTING_SIGNATURES: { label: "Recolectando firmas", tone: "warning" },
  CLOSED: { label: "Cerrada", tone: "success" },
  CANCELLED: { label: "Cancelada", tone: "danger" },
};

export const RESPONSE_LABELS: Record<InvitationResponse, Labeled> = {
  PENDING: { label: "Sin respuesta", tone: "neutral" },
  ACCEPTED: { label: "Asistirá", tone: "success" },
  DECLINED: { label: "No asistirá", tone: "danger" },
};

/** Texto de los botones de respuesta a la convocatoria. */
export const ANSWER_LABELS: Record<AttendanceAnswer, string> = {
  ACCEPTED: "Asistiré",
  DECLINED: "No asistiré",
};

export const SESSION_ROLE_LABELS: Record<SessionRole, string> = {
  PRESIDENTE: "Presidente",
  SECRETARIO: "Secretario",
  CONSEJERO: "Consejero",
};

export const SIGNER_ANSWER_LABELS: Record<SignerAnswer, Labeled> = {
  PENDING: { label: "Pendiente", tone: "neutral" },
  SIGNED: { label: "Firmó", tone: "success" },
  NOT_SIGNED: { label: "No firmó", tone: "danger" },
};

/** Texto de las opciones de respuesta a la solicitud de firma. */
export const SIGNATURE_ANSWER_LABELS: Record<SignatureAnswer, string> = {
  SIGNED: "Firmo",
  NOT_SIGNED: "No firmo",
};

/** Declaración que acepta quien firma el acta. */
export const SIGNATURE_CONSENT =
  "Al firmar declaro que he leído el acta y que esta firma electrónica me identifica.";

/** Acciones del historial de la sesión (auditoría). */
export const SESSION_HISTORY_LABELS: Record<string, string> = {
  COUNCIL_SESSION_CREATED: "Sesión creada",
  COUNCIL_SESSION_CONVENED: "Convocatoria enviada",
  COUNCIL_SESSION_INVITATION_RESENT: "Convocatoria reenviada",
  COUNCIL_SESSION_INVITATION_ANSWERED: "Respuesta de asistencia",
  COUNCIL_SESSION_CANCELLED: "Sesión cancelada",
  COUNCIL_MINUTES_UPLOADED: "Acta cargada",
  COUNCIL_MINUTES_REPLACED: "Acta reemplazada",
  COUNCIL_SIGNATURES_REQUESTED: "Acta enviada a firma",
  COUNCIL_SIGNATURE_REQUEST_RESENT: "Solicitud de firma reenviada",
  COUNCIL_MINUTES_SIGNED: "Firmó el acta",
  COUNCIL_MINUTES_NOT_SIGNED: "No firmó el acta",
  COUNCIL_SESSION_CLOSED: "Sesión cerrada con el acta firmada",
};

/** Etapas del expediente de la sesión. */
export const SESSION_STAGES = ["Convocatoria", "Acta", "Firmas", "Cerrada"] as const;
