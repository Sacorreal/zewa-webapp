import type { Labeled } from "@/components/shared/status-pill";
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
    accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
    formats: "PDF, Word o imagen",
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
  PROXY: {
    label: "Poderes",
    required: false,
    multiple: true,
    maxBytes: 20 * MB,
    accept: ".pdf,application/pdf",
    formats: "solo PDF; al cerrar se unifican en un único PDF",
    requiresName: false,
  },
  MINUTES: {
    label: "Acta de asamblea",
    required: true,
    multiple: false,
    maxBytes: 20 * MB,
    accept: ".pdf,.doc,.docx",
    formats: "PDF o Word",
    requiresName: false,
  },
  AUDIT_REPORT: {
    label: "Informe revisoría fiscal",
    required: false,
    multiple: false,
    maxBytes: 20 * MB,
    accept: ".pdf,.doc,.docx",
    formats: "PDF o Word",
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

export const documentTypeLabel = (type: AssemblyDocumentType): string =>
  type === "PROXIES_MERGED" ? "Poderes unificados" : DOCUMENT_TYPE_RULES[type].label;
