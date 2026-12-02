import type { Labeled } from "@/components/shared/status-pill";
import { PDF_ACCEPT_ATTRIBUTE, PDF_FORMATS_LABEL } from "@/lib/validation/pdf";
import type {
  AssemblyDocumentType,
  AssemblyStatus,
  AssemblyType,
  UploadableDocumentType,
} from "../types/assembly.types";

export const ASSEMBLY_TYPE_LABELS: Record<AssemblyType, string> = {
  ORDINARY: "Ordinaria",
  EXTRAORDINARY: "Extraordinaria",
};

export const ASSEMBLY_STATUS_LABELS: Record<AssemblyStatus, Labeled> = {
  DRAFT: { label: "Borrador", tone: "neutral" },
  IN_PROGRESS: { label: "En carga", tone: "warning" },
  CLOSED: { label: "Cerrado", tone: "success" },
};

const MB = 1024 * 1024;
const GB = 1024 * MB;
const PDF_ONLY = { accept: PDF_ACCEPT_ATTRIBUTE, formats: PDF_FORMATS_LABEL } as const;

/**
 * Espejo de las reglas de zewa-api (`ASSEMBLY_DOCUMENT_RULES`) para guiar la UI.
 * La validación definitiva la hace siempre el API.
 */
export interface DocumentTypeRule {
  label: string;
  required: boolean;
  multiple: boolean;
  maxBytes: number;
  /** Valor del atributo `accept`; sin valor se acepta cualquier formato. */
  accept?: string;
  formats: string;
  requiresName: boolean;
}

export const DOCUMENT_TYPE_RULES: Record<UploadableDocumentType, DocumentTypeRule> = {
  CONVOCATION: {
    label: "Convocatoria asamblea",
    required: true,
    multiple: false,
    maxBytes: 20 * MB,
    ...PDF_ONLY,
    requiresName: false,
  },
  ATTENDANCE: {
    label: "Matriz listado de asistencia",
    required: true,
    multiple: false,
    maxBytes: 20 * MB,
    accept: ".pdf,.xls,.xlsx,.csv",
    formats: "PDF, Excel o CSV",
    requiresName: false,
  },
  MINUTES: {
    label: "Acta de asamblea",
    required: true,
    multiple: false,
    maxBytes: 20 * MB,
    ...PDF_ONLY,
    requiresName: false,
  },
  AUDIT_REPORT: {
    label: "Informe revisoría fiscal",
    required: false,
    multiple: false,
    maxBytes: 20 * MB,
    ...PDF_ONLY,
    requiresName: false,
  },
  RECORDING: {
    label: "Grabaciones de la sesión",
    required: false,
    multiple: true,
    maxBytes: 5 * GB,
    accept: "audio/*,video/*",
    formats: "audio o video",
    requiresName: false,
  },
  ANNEX: {
    label: "Anexos",
    required: false,
    multiple: true,
    maxBytes: 20 * MB,
    formats: "cualquier formato, con un nombre que lo identifique",
    requiresName: true,
  },
};

/** Espejo de `ASSEMBLY_PROXY_RULE` de zewa-api: un PDF por inmueble. */
export const PROXY_FILE_RULE = {
  maxBytes: 20 * MB,
  ...PDF_ONLY,
} as const;

export const documentTypeLabel = (type: AssemblyDocumentType): string =>
  type === "PROXIES_MERGED" ? "Poderes unificados" : DOCUMENT_TYPE_RULES[type].label;
