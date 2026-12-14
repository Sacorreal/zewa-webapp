import { z } from "zod";
import { todayInColombia } from "@/lib/format";
import {
  INCIDENT_TIME_KINDS,
  OFFENDER_CAPACITIES,
  PSC_EVIDENCE_KINDS,
  REPORT_SOURCES,
  type PscCase,
} from "../types/psc-case.types";

/** Espejo de `PSC_INCIDENT_LIMITS` de zewa-api. */
export const PSC_LIMITS = {
  description: 2000,
  place: 200,
  reportSourceOther: 120,
  reporterName: 160,
  reporterContact: 160,
  affectedPartyName: 160,
  affectedPartyEmail: 254,
  evidenceDescription: 200,
  voidReason: 1000,
  evidenceBytes: 20 * 1024 * 1024,
} as const;

/** Pruebas del hecho: documentos, fotos, audio y video (espejo de `SANCTION_EVIDENCE_TYPES`). */
export const PSC_EVIDENCE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "audio/mpeg",
  "audio/mp4",
  "video/mp4",
] as const;
export const PSC_EVIDENCE_ACCEPT = ".pdf,.jpg,.jpeg,.png,.mp3,.m4a,.mp4";
export const PSC_EVIDENCE_FORMATS_LABEL = "PDF, JPG, PNG, MP3, M4A o MP4";

export function pscEvidenceError(file: File): string | null {
  if (!(PSC_EVIDENCE_TYPES as readonly string[]).includes(file.type)) {
    return `Solo se admiten archivos ${PSC_EVIDENCE_FORMATS_LABEL}.`;
  }
  if (file.size > PSC_LIMITS.evidenceBytes) return "El archivo supera los 20 MB.";
  return null;
}

export const pscIdSchema = z.uuid();

/** Cómo se registra la parte afectada: ninguna, del censo o escrita a mano. */
export const AFFECTED_PARTY_MODES = ["NONE", "CENSUS", "MANUAL"] as const;
export type AffectedPartyMode = (typeof AFFECTED_PARTY_MODES)[number];

const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres.`);

const unitSelection = z
  .object({ propertyId: z.string(), section: z.string().nullable(), unit: z.string() })
  .nullable();

/** Campos del hecho (crear y editar). Los textos opcionales vacíos son `""`. */
const incidentFields = z.object({
  occurredOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indica la fecha del hecho."),
  timeKind: z.enum(INCIDENT_TIME_KINDS, { message: "Indica cómo se conoce la hora del hecho." }),
  timeFrom: z.string(),
  timeTo: z.string(),
  place: text(PSC_LIMITS.place).min(1, "Indica el lugar exacto del hecho."),
  reportSource: z.enum(REPORT_SOURCES, { message: "Indica quién reporta el hecho." }),
  reportSourceOther: text(PSC_LIMITS.reportSourceOther),
  reporterName: text(PSC_LIMITS.reporterName),
  reporterUnit: unitSelection,
  reporterContact: text(PSC_LIMITS.reporterContact),
  offenderCapacity: z.enum(OFFENDER_CAPACITIES, { message: "Indica la calidad del presunto infractor." }),
  description: text(PSC_LIMITS.description).min(1, "Describe el hecho con modo, tiempo y lugar."),
  affectedMode: z.enum(AFFECTED_PARTY_MODES),
  affectedPartyMembershipId: z.string(),
  affectedPartyName: text(PSC_LIMITS.affectedPartyName),
  affectedPartyEmail: text(PSC_LIMITS.affectedPartyEmail),
  previousProcessId: z.string(),
  breachedAgreementProcessId: z.string(),
});

type IncidentFields = z.infer<typeof incidentFields>;

/** Reglas que cruzan campos; las mismas de `pscIncidentError` en zewa-api. */
function incidentRules(values: IncidentFields, context: z.RefinementCtx) {
  const issue = (path: keyof IncidentFields, message: string) => context.addIssue({ code: "custom", path: [path], message });
  if (values.occurredOn > todayInColombia()) issue("occurredOn", "La fecha del hecho no puede ser futura.");
  if (values.timeKind !== "UNKNOWN" && !CLOCK_TIME.test(values.timeFrom)) {
    issue("timeFrom", "Indica la hora (HH:MM).");
  }
  if (values.timeKind === "RANGE") {
    if (!CLOCK_TIME.test(values.timeTo)) issue("timeTo", "Indica la hora final de la franja.");
    else if (values.timeTo === values.timeFrom) issue("timeTo", "La franja debe tener horas de inicio y fin distintas.");
  }
  if (values.reportSource === "OTHER" && !values.reportSourceOther) {
    issue("reportSourceOther", "Indica cuál es la fuente del reporte.");
  }
  if (values.affectedMode === "CENSUS" && !values.affectedPartyMembershipId) {
    issue("affectedPartyMembershipId", "Elige a la persona afectada.");
  }
  if (values.affectedMode === "MANUAL") {
    if (!values.affectedPartyName) issue("affectedPartyName", "Escribe el nombre de la persona afectada.");
    if (!z.email().safeParse(values.affectedPartyEmail).success) {
      issue("affectedPartyEmail", "Escribe un correo válido para notificarla.");
    }
  }
}

export const pscIncidentSchema = incidentFields.superRefine(incidentRules);
export type PscIncidentInput = z.input<typeof pscIncidentSchema>;

export const registerPscCaseSchema = incidentFields
  .extend({ unit: unitSelection.refine((unit) => Boolean(unit?.propertyId), "Elige la unidad.") })
  .superRefine(incidentRules);
export type RegisterPscCaseInput = z.input<typeof registerPscCaseSchema>;

const orNull = (value: string) => value || null;

/** Cuerpo de `PUT /tenant/psc-cases/:id` (y del alta, sin la unidad). */
export function incidentBody(values: IncidentFields) {
  const census = values.affectedMode === "CENSUS";
  const manual = values.affectedMode === "MANUAL";
  return {
    occurredOn: values.occurredOn,
    timeKind: values.timeKind,
    timeFrom: values.timeKind === "UNKNOWN" ? null : values.timeFrom,
    timeTo: values.timeKind === "RANGE" ? values.timeTo : null,
    place: values.place,
    reportSource: values.reportSource,
    reportSourceOther: values.reportSource === "OTHER" ? values.reportSourceOther : null,
    reporterName: orNull(values.reporterName),
    reporterPropertyId: values.reporterUnit?.propertyId || null,
    reporterContact: orNull(values.reporterContact),
    offenderCapacity: values.offenderCapacity,
    description: values.description,
    affectedPartyMembershipId: census ? values.affectedPartyMembershipId : null,
    affectedPartyName: manual ? values.affectedPartyName : null,
    affectedPartyEmail: manual ? values.affectedPartyEmail : null,
    previousProcessId: orNull(values.previousProcessId),
    breachedAgreementProcessId: orNull(values.breachedAgreementProcessId),
  };
}

export const EMPTY_INCIDENT: PscIncidentInput = {
  occurredOn: todayInColombia(),
  timeKind: "EXACT",
  timeFrom: "",
  timeTo: "",
  place: "",
  reportSource: "SECURITY",
  reportSourceOther: "",
  reporterName: "",
  reporterUnit: null,
  reporterContact: "",
  offenderCapacity: "OWNER",
  description: "",
  affectedMode: "NONE",
  affectedPartyMembershipId: "",
  affectedPartyName: "",
  affectedPartyEmail: "",
  previousProcessId: "",
  breachedAgreementProcessId: "",
};

/** Valores del formulario a partir de la ficha (edición en REGISTRO). */
export function incidentValuesOf({ incident }: PscCase): PscIncidentInput {
  const party = incident.affectedParty;
  const reporter = incident.reporter.property;
  return {
    occurredOn: incident.occurredOn,
    timeKind: incident.time.kind,
    timeFrom: incident.time.from ?? "",
    timeTo: incident.time.to ?? "",
    place: incident.place,
    reportSource: incident.reportSource,
    reportSourceOther: incident.reportSourceOther ?? "",
    reporterName: incident.reporter.name ?? "",
    reporterUnit: reporter && { propertyId: reporter.id, section: reporter.section, unit: reporter.unit },
    reporterContact: incident.reporter.contact ?? "",
    offenderCapacity: incident.offenderCapacity,
    description: incident.description,
    affectedMode: party ? (party.membershipId ? "CENSUS" : "MANUAL") : "NONE",
    affectedPartyMembershipId: party?.membershipId ?? "",
    affectedPartyName: party && !party.membershipId ? party.name : "",
    affectedPartyEmail: party && !party.membershipId ? (party.email ?? "") : "",
    previousProcessId: incident.previousProcess?.id ?? "",
    breachedAgreementProcessId: incident.breachedAgreementProcess?.id ?? "",
  };
}

export const pscEvidenceDetailsSchema = z.object({
  kind: z.enum(PSC_EVIDENCE_KINDS, { message: "Elige el tipo de prueba." }),
  description: text(PSC_LIMITS.evidenceDescription).min(1, "Describe la prueba (qué muestra, fecha, folio…)."),
});
export type PscEvidenceDetailsInput = z.infer<typeof pscEvidenceDetailsSchema>;

export const declaredEvidenceSchema = pscEvidenceDetailsSchema.extend({
  fileName: z.string().min(1).max(255),
  contentType: z.enum(PSC_EVIDENCE_TYPES, { message: `Solo se admiten archivos ${PSC_EVIDENCE_FORMATS_LABEL}.` }),
  sizeBytes: z.number().int().positive().max(PSC_LIMITS.evidenceBytes, "El archivo supera los 20 MB."),
});

export const voidReasonSchema = text(PSC_LIMITS.voidReason).min(1, "Escribe el motivo de la anulación.");
