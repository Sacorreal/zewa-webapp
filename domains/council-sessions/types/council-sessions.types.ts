import type { YearlyNumbering } from "@/components/shared/yearly-numbering-summary";
import type { Paginated } from "@/lib/api/paginated";
import type { CouncilRole } from "@/domains/council/types/council.types";

/** Consecutivo de las actas del Consejo en el año en curso. */
export interface CouncilMinutesNumbering extends YearlyNumbering {
  /** Código que tendrá la próxima acta, p. ej. `ACTA-CA-2026-001`. */
  nextCode: string;
}

export const COUNCIL_SESSION_KINDS = ["ORDINARY", "EXTRAORDINARY"] as const;
export type CouncilSessionKind = (typeof COUNCIL_SESSION_KINDS)[number];

export const CONVOCATION_MODALITIES = ["IN_PERSON", "VIRTUAL"] as const;
export type ConvocationModality = (typeof CONVOCATION_MODALITIES)[number];

export const COUNCIL_SESSION_STATUSES = [
  "CONVENED",
  "AWAITING_MINUTES",
  "MINUTES_LOADED",
  "COLLECTING_SIGNATURES",
  "CLOSED",
  "CANCELLED",
] as const;
export type CouncilSessionStatus = (typeof COUNCIL_SESSION_STATUSES)[number];

export const ATTENDANCE_ANSWERS = ["ACCEPTED", "DECLINED"] as const;
export type AttendanceAnswer = (typeof ATTENDANCE_ANSWERS)[number];
export type InvitationResponse = "PENDING" | AttendanceAnswer;

export const SESSION_ROLES = ["PRESIDENTE", "SECRETARIO", "CONSEJERO"] as const;
/** Rol de la persona en una sesión (independiente de su cargo permanente). */
export type SessionRole = (typeof SESSION_ROLES)[number];

export const SIGNATURE_ANSWERS = ["SIGNED", "NOT_SIGNED"] as const;
export type SignatureAnswer = (typeof SIGNATURE_ANSWERS)[number];
export type SignerAnswer = "PENDING" | SignatureAnswer;

export interface SignatureTally {
  signed: number;
  notSigned: number;
  pending: number;
  total: number;
}

export interface AttendanceTally {
  accepted: number;
  declined: number;
  pending: number;
  total: number;
}

export interface CouncilSessionSummary {
  id: string;
  heldAt: string;
  kind: CouncilSessionKind;
  convened: boolean;
  status: CouncilSessionStatus;
  minutesCode: string | null;
  /** `null` si la sesión no se convocó. */
  attendance: AttendanceTally | null;
  /** `null` hasta que el acta se envía a firma. */
  signatures: SignatureTally | null;
  createdAt: string;
}

export type CouncilSessionList = Paginated<CouncilSessionSummary>;

export interface Convocation {
  modality: ConvocationModality;
  location: string | null;
  meetingUrl: string | null;
  purpose: string;
  sentAt: string;
}

export interface Invitee {
  id: string;
  councilMemberId: string;
  memberName: string;
  memberEmail: string;
  response: InvitationResponse;
  respondedAt: string | null;
  comment: string | null;
}

export interface SessionHistoryEntry {
  id: string;
  action: string;
  actorName: string | null;
  newValues: Record<string, unknown> | null;
  createdAt: string;
}

export interface CouncilSessionDetail extends CouncilSessionSummary {
  convocation: Convocation | null;
  invitees: Invitee[];
  /** Convocatoria de quien consulta, si es uno de los convocados. */
  myInvitee: Invitee | null;
  attendanceOpen: boolean;
  cancellationReason: string | null;
  cancelledAt: string | null;
  createdByName: string | null;
  /** Acta cargada, o `null` si todavía no hay. */
  minutes: SessionMinutes | null;
  /** Si el acta se puede cargar o reemplazar ahora (sesión celebrada y sin enviar a firma). */
  canUploadMinutes: boolean;
  /** Firmantes del acta (vacío hasta enviarla a firma). */
  signers: Signer[];
  /** Solicitud de firma de quien consulta, si es firmante. */
  mySigner: Signer | null;
  /** Si el acta se puede enviar a firma ahora. */
  canRequestSignatures: boolean;
  /** Fecha de cierre (cuando respondió el último firmante). */
  closedAt: string | null;
  /** Acta firmada (acta + hoja de firmas); `null` hasta el cierre. */
  signedMinutes: SignedMinutes | null;
  history: SessionHistoryEntry[];
}

export interface Signer {
  id: string;
  councilMemberId: string;
  memberName: string;
  memberEmail: string;
  sessionRole: SessionRole;
  answer: SignerAnswer;
  comment: string | null;
  answeredAt: string | null;
  /** Si firmó con la imagen de su firma registrada. */
  withSignatureImage: boolean;
}

/** Miembro activo del consejo que se puede incluir entre los firmantes. */
export interface SignatureCandidate {
  councilMemberId: string;
  memberName: string;
  memberEmail: string;
  permanentRole: CouncilRole;
  suggestedSessionRole: SessionRole;
  /** Respuesta a la convocatoria; `null` si la sesión no se convocó. */
  attendance: InvitationResponse | null;
  preselected: boolean;
  hasActiveAccount: boolean;
  hasSignature: boolean;
}

/** Lo que ve el firmante al abrir el enlace del correo. */
export interface MinutesSignaturePreview {
  tenantName: string;
  memberName: string;
  sessionRole: SessionRole;
  kind: CouncilSessionKind;
  heldAt: string;
  minutesCode: string;
  minutesFileName: string;
  /** URL prefirmada temporal del acta. */
  minutesUrl: string;
  minutesSha256: string;
  hasSignature: boolean;
  signaturePreviewUrl: string | null;
  answer: SignerAnswer;
  comment: string | null;
  answeredAt: string | null;
  expiresAt: string | null;
}

export interface SignatureAnswerResult {
  answer: SignerAnswer;
  answeredAt: string;
}

export interface SignedMinutes {
  fileName: string;
  sizeBytes: number;
  sha256: string;
  url: string;
}

export interface SessionMinutes {
  code: string;
  fileName: string;
  sizeBytes: number;
  sha256: string;
  uploadedAt: string | null;
  uploadedByName: string | null;
  /** URL prefirmada temporal del PDF. */
  url: string;
}

export interface MinutesUploadResult {
  minutesCode: string;
}

/** Miembro activo del consejo que recibiría la convocatoria. */
export interface ConvocationRecipient {
  councilMemberId: string;
  memberName: string;
  role: CouncilRole;
}

/** Lo que ve el miembro al abrir el enlace de la convocatoria. */
export interface SessionInvitationPreview {
  tenantName: string;
  memberName: string;
  kind: CouncilSessionKind;
  heldAt: string;
  modality: ConvocationModality;
  location: string | null;
  meetingUrl: string | null;
  purpose: string;
  response: InvitationResponse;
  comment: string | null;
  respondedAt: string | null;
}

export interface InvitationAnswerResult {
  response: InvitationResponse;
  respondedAt: string;
}
