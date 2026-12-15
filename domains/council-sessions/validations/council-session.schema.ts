import { z } from "zod";
import { paginationQueryShape } from "@/lib/api/paginated";
import { emailLinkTokenSchema } from "@/lib/validation/password";
import { colombiaLocalDateTimeToIso, todayInColombia } from "@/lib/format";
import {
  ATTENDANCE_ANSWERS,
  CONVOCATION_MODALITIES,
  COUNCIL_SESSION_KINDS,
  COUNCIL_SESSION_STATUSES,
  SESSION_ROLES,
  SIGNATURE_ANSWERS,
} from "../types/council-sessions.types";

/** Espejo de los límites de zewa-api (`CONVOCATION_LIMITS`, `INVITEE_LIMITS`). */
export const CONVOCATION_LIMITS = { location: 300, meetingUrl: 2048, purpose: 2000 } as const;
export const ATTENDANCE_COMMENT_MAX_LENGTH = 1000;
const SEARCH_MAX_LENGTH = 50;

const LOCAL_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Formulario de una sesión nueva. La fecha y hora es la de un
 * `<input type="datetime-local">`, leída en hora de Colombia. Mismas reglas
 * cruzadas que zewa-api (`newSessionError`): sin fechas pasadas y, con
 * convocatoria, fecha y hora futuras, objeto obligatorio y lugar o enlace
 * `https://` según la modalidad.
 */
export const councilSessionFormSchema = z
  .object({
    kind: z.enum(COUNCIL_SESSION_KINDS, { message: "Elige el tipo de sesión." }),
    heldAt: z.string().regex(LOCAL_DATE_TIME, "Elige la fecha y hora de la sesión."),
    convene: z.boolean(),
    modality: z.enum(CONVOCATION_MODALITIES, { message: "Elige la modalidad." }),
    location: z.string().trim().max(CONVOCATION_LIMITS.location, "El lugar es demasiado largo."),
    meetingUrl: z.string().trim().max(CONVOCATION_LIMITS.meetingUrl, "El enlace es demasiado largo."),
    purpose: z
      .string()
      .trim()
      .max(CONVOCATION_LIMITS.purpose, `El objeto no puede superar ${CONVOCATION_LIMITS.purpose} caracteres.`),
  })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    if (!LOCAL_DATE_TIME.test(values.heldAt)) return;
    if (values.heldAt.slice(0, 10) < todayInColombia()) {
      issue("heldAt", "La fecha de la sesión no puede ser anterior a hoy.");
      return;
    }
    if (!values.convene) return;
    if (new Date(colombiaLocalDateTimeToIso(values.heldAt)).getTime() <= Date.now()) {
      issue("heldAt", "Para enviar la convocatoria, la fecha y hora deben ser futuras.");
    }
    if (!values.purpose) issue("purpose", "Indica el objeto de la sesión.");
    if (values.modality === "IN_PERSON" && !values.location) {
      issue("location", "Indica el lugar de la sesión presencial.");
    }
    if (values.modality === "VIRTUAL" && !isHttpsUrl(values.meetingUrl)) {
      issue("meetingUrl", "Indica el enlace de la reunión virtual (debe empezar por https://).");
    }
  });

export type CouncilSessionFormInput = z.infer<typeof councilSessionFormSchema>;

/** Cuerpo de `POST /tenant/council-sessions`: solo envía los datos de la convocatoria si se convoca. */
export function councilSessionBody(values: CouncilSessionFormInput) {
  const base = {
    kind: values.kind,
    heldAt: colombiaLocalDateTimeToIso(values.heldAt),
    convene: values.convene,
  };
  if (!values.convene) return base;
  const inPerson = values.modality === "IN_PERSON";
  return {
    ...base,
    convocation: {
      modality: values.modality,
      purpose: values.purpose,
      ...(inPerson ? { location: values.location } : { meetingUrl: values.meetingUrl }),
    },
  };
}

export const councilSessionIdSchema = z.uuid();

export const councilSessionListQuerySchema = z.object({
  search: z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
  year: z.coerce.number().int().min(2000).max(2100).optional().catch(undefined),
  status: z.enum(COUNCIL_SESSION_STATUSES).optional().catch(undefined),
  ...paginationQueryShape(),
});

export type CouncilSessionListQuery = z.infer<typeof councilSessionListQuerySchema>;

/** Respuesta de asistencia (desde la sesión iniciada o el enlace del correo). */
export const attendanceAnswerSchema = z.object({
  response: z.enum(ATTENDANCE_ANSWERS, { message: "Indica si asistirás o no." }),
  comment: z
    .string()
    .trim()
    .max(ATTENDANCE_COMMENT_MAX_LENGTH, `El comentario no puede superar ${ATTENDANCE_COMMENT_MAX_LENGTH} caracteres.`),
});

export type AttendanceAnswerInput = z.infer<typeof attendanceAnswerSchema>;

export const sessionInvitationAnswerSchema = attendanceAnswerSchema.extend({ token: emailLinkTokenSchema });

export type SessionInvitationAnswerInput = z.infer<typeof sessionInvitationAnswerSchema>;

/** El acta: un PDF de hasta 20 MB (zewa-api vuelve a validar y comprueba que sea legible). */
export const MINUTES_MAX_BYTES = 20 * 1024 * 1024;

export const minutesFileSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.string().max(255).optional(),
  sizeBytes: z
    .number()
    .int()
    .min(1, "El archivo está vacío.")
    .max(MINUTES_MAX_BYTES, "El acta admite archivos de hasta 20 MB."),
});
export type MinutesFileInput = z.infer<typeof minutesFileSchema>;

/**
 * Firmantes del acta. Mismas reglas que zewa-api (`signersError`): al menos
 * dos, un Presidente y un Secretario exactamente y el resto Consejeros.
 */
export const signatureRequestSchema = z
  .object({
    signers: z.array(
      z.object({
        councilMemberId: z.uuid(),
        sessionRole: z.enum(SESSION_ROLES, { message: "Elige el rol en la sesión." }),
      }),
    ),
  })
  .superRefine(({ signers }, context) => {
    const issue = (message: string) => context.addIssue({ code: "custom", path: ["signers"], message });
    if (signers.length < 2) {
      issue("Selecciona al menos dos firmantes: el Presidente y el Secretario de la sesión.");
      return;
    }
    const count = (role: (typeof SESSION_ROLES)[number]) =>
      signers.filter(({ sessionRole }) => sessionRole === role).length;
    if (count("PRESIDENTE") !== 1) issue("La sesión debe tener exactamente un Presidente entre los firmantes.");
    else if (count("SECRETARIO") !== 1) issue("La sesión debe tener exactamente un Secretario entre los firmantes.");
  });
export type SignatureRequestInput = z.infer<typeof signatureRequestSchema>;

/** Espejo de `SIGNER_LIMITS.comment` de zewa-api. */
export const SIGNATURE_COMMENT_MAX_LENGTH = 1000;

/** Respuesta a la solicitud de firma: quien no firma explica por qué. */
export const signatureAnswerSchema = z
  .object({
    answer: z.enum(SIGNATURE_ANSWERS, { message: "Indica si firmas o no el acta." }),
    comment: z
      .string()
      .trim()
      .max(SIGNATURE_COMMENT_MAX_LENGTH, `El comentario no puede superar ${SIGNATURE_COMMENT_MAX_LENGTH} caracteres.`),
  })
  .refine(({ answer, comment }) => answer !== "NOT_SIGNED" || comment.length > 0, {
    path: ["comment"],
    message: "Indica en un comentario por qué no firmas el acta.",
  });
export type SignatureAnswerInput = z.infer<typeof signatureAnswerSchema>;

export const publicSignatureAnswerSchema = signatureAnswerSchema.and(z.object({ token: emailLinkTokenSchema }));
export type PublicSignatureAnswerInput = z.infer<typeof publicSignatureAnswerSchema>;

