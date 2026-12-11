import { SANCTION_PROCESS_STATUSES } from "@/domains/sanction-processes/types/sanction-process.types";
import { z } from "zod";
import { BULK_CASE_ACTIONS, PHYSICAL_NOTICE_METHODS } from "../types/sanction-case.types";

/** Límites espejo de zewa-api (`COUNCIL_MINUTES_MAX_LENGTH`, escritos y soportes). */
export const CASE_LIMITS = {
  minutesNumber: 60,
  concept: 20_000,
  notes: 2_000,
  statement: 20_000,
  voucher: 60,
  receivedBy: 160,
  attachmentBytes: 20 * 1024 * 1024,
  attachmentsPerStage: 10,
} as const;

/** Pruebas y soportes: PDF o fotos (espejo de `SANCTION_ATTACHMENT_TYPES`). */
export const CASE_ATTACHMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;
export const CASE_ATTACHMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png";

const calendarDate = (message: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message);

export const caseIdSchema = z.uuid();

export const councilSessionSchema = z.object({
  minutesNumber: z
    .string()
    .trim()
    .min(1, "Escribe el número del acta del Consejo.")
    .max(CASE_LIMITS.minutesNumber),
  sessionDate: calendarDate("Indica la fecha de la sesión del Consejo."),
  notes: z.string().trim().max(CASE_LIMITS.notes).optional(),
});
export type CouncilSessionInput = z.infer<typeof councilSessionSchema>;

const concept = z
  .string()
  .trim()
  .min(1, "Escribe el concepto del Consejo.")
  .max(CASE_LIMITS.concept);

export const defenseDecisionSchema = councilSessionSchema.extend({
  decision: z.enum(["IMPOSE", "NOT_IMPOSE"], { message: "Elige la decisión del Consejo." }),
  concept,
  analysisId: z.uuid().optional(),
});
export type DefenseDecisionInput = z.infer<typeof defenseDecisionSchema>;

const imposeOrNot = z.enum(["IMPOSE", "NOT_IMPOSE"], { message: "Elige la decisión del Consejo." });

/**
 * Sin descargos (cuerpo del API): en IPA basta el acta; en PSC el Consejo
 * decide si impone y motiva con su concepto (zewa-api aplica la regla del flujo).
 */
export const noDefenseDecisionSchema = councilSessionSchema.extend({
  decision: imposeOrNot.optional(),
  concept: z.string().trim().max(CASE_LIMITS.concept).optional(),
});

/** Formulario sin descargos de los flujos que exigen la resolución motivada (PSC, CA-15). */
export const motivatedNoDefenseSchema = councilSessionSchema.extend({ decision: imposeOrNot, concept });

export const appealDecisionSchema = councilSessionSchema.extend({
  decision: z.enum(["DISMISS_APPEAL", "GRANT_APPEAL"], { message: "Elige la decisión del Consejo." }),
  concept,
  analysisId: z.uuid().optional(),
});
export type AppealDecisionInput = z.infer<typeof appealDecisionSchema>;

export const judicialInquirySchema = z.object({ filed: z.boolean() });

export const judicialRulingSchema = z.object({
  outcome: z.enum(["CONFIRMS", "ANNULS"], { message: "Elige el sentido del fallo." }),
  attachmentId: z.uuid({ message: "Adjunta el soporte del fallo." }),
});

export const markPaidSchema = z.object({
  accountingVoucher: z
    .string()
    .trim()
    .min(1, "Escribe el número del soporte contable.")
    .max(CASE_LIMITS.voucher),
});
export type MarkPaidInput = z.infer<typeof markPaidSchema>;

export const physicalNoticeSchema = z.object({
  notifiedOn: calendarDate("Indica la fecha de la notificación."),
  method: z.enum(PHYSICAL_NOTICE_METHODS, { message: "Elige el método de notificación." }),
  receivedBy: z.string().trim().max(CASE_LIMITS.receivedBy).optional(),
  attachmentId: z.uuid({ message: "Adjunta el soporte de la notificación." }),
});
export type PhysicalNoticeInput = z.infer<typeof physicalNoticeSchema>;

/**
 * Fechas de una medida con duración en firme (paso 5.7). zewa-api valida
 * además que empiece después de la firmeza y que no haya terminado.
 */
export const measureApplicationSchema = z
  .object({
    startsOn: calendarDate("Indica la fecha de inicio de la medida."),
    endsOn: calendarDate("Indica la fecha de fin de la medida."),
  })
  .refine(({ startsOn, endsOn }) => endsOn >= startsOn, {
    message: "La fecha de fin no puede ser anterior a la fecha de inicio.",
    path: ["endsOn"],
  });
export type MeasureApplicationInput = z.infer<typeof measureApplicationSchema>;

/** Escrito radicado en físico que la administración registra (CA-19). */
export const physicalSubmissionSchema = z.object({
  kind: z.enum(["DEFENSE", "APPEAL"]),
  statement: z
    .string()
    .trim()
    .min(1, "Transcribe o resume el escrito radicado.")
    .max(CASE_LIMITS.statement, `El texto admite hasta ${CASE_LIMITS.statement} caracteres.`),
  filedOn: calendarDate("Indica la fecha de radicación."),
  supportAttachmentId: z.uuid({ message: "Adjunta el escrito escaneado con el sello de radicación." }),
});
export type PhysicalSubmissionInput = z.infer<typeof physicalSubmissionSchema>;

export const statementSchema = z.object({
  statement: z
    .string()
    .trim()
    .min(1, "Escribe tu comentario.")
    .max(CASE_LIMITS.statement, `El texto admite hasta ${CASE_LIMITS.statement} caracteres.`),
});
export type StatementInput = z.infer<typeof statementSchema>;

export const declaredFileSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.enum(CASE_ATTACHMENT_TYPES, { message: "Solo se admiten archivos PDF, JPG o PNG." }),
  sizeBytes: z
    .number()
    .int()
    .min(1)
    .max(CASE_LIMITS.attachmentBytes, "Cada archivo debe pesar como máximo 20 MB."),
});

export const bulkActionSchema = z
  .object({
    action: z.enum(BULK_CASE_ACTIONS),
    processIds: z.array(z.uuid()).min(1, "Elige al menos un expediente.").max(200),
    minutesNumber: z.string().trim().max(CASE_LIMITS.minutesNumber).optional(),
    sessionDate: z.string().optional(),
  })
  .refine(
    ({ action, minutesNumber, sessionDate }) =>
      action !== "NO_DEFENSE_RESOLUTION" || (Boolean(minutesNumber) && Boolean(sessionDate)),
    { message: "Indica el acta y la fecha de la sesión del Consejo.", path: ["minutesNumber"] },
  );
export type BulkActionInput = z.infer<typeof bulkActionSchema>;

/** Validación de cortesía en el navegador (zewa-api valida de nuevo). */
export function caseAttachmentError(file: File): string | null {
  if (!(CASE_ATTACHMENT_TYPES as readonly string[]).includes(file.type)) {
    return "Solo se admiten archivos PDF, JPG o PNG.";
  }
  if (file.size > CASE_LIMITS.attachmentBytes) return "Cada archivo debe pesar como máximo 20 MB.";
  return null;
}

/** Solo desarrollo: cambio manual de estado desde el panel global. */
export const overrideCaseStatusSchema = z.object({
  processId: z.uuid({ message: "Pega el id del proceso (está en la URL del expediente)." }),
  status: z.enum(SANCTION_PROCESS_STATUSES, { message: "Elige el estado." }),
  reason: z.string().trim().min(1, "Escribe el motivo.").max(500),
});

