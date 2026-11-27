import type { Paginated } from "@/lib/api/paginated";

export const ASSEMBLY_TYPES = ["ORDINARY", "EXTRAORDINARY"] as const;
export type AssemblyType = (typeof ASSEMBLY_TYPES)[number];

/** Borrador (datos editables) → En carga (solo agregar documentos) → Cerrado (inmutable). */
export const ASSEMBLY_STATUSES = ["DRAFT", "IN_PROGRESS", "CLOSED"] as const;
export type AssemblyStatus = (typeof ASSEMBLY_STATUSES)[number];

/** Tipos que carga el administrador; `PROXIES_MERGED` lo genera zewa-api al cerrar. */
export const UPLOADABLE_DOCUMENT_TYPES = [
  "CONVOCATION",
  "ATTENDANCE",
  "PROXY",
  "MINUTES",
  "AUDIT_REPORT",
  "RECORDING",
  "ANNEX",
] as const;
export type UploadableDocumentType = (typeof UPLOADABLE_DOCUMENT_TYPES)[number];
export type AssemblyDocumentType = UploadableDocumentType | "PROXIES_MERGED";

export type UploadStatus = "PENDING" | "UPLOADED";

export interface Assembly {
  id: string;
  code: string;
  type: AssemblyType;
  heldOn: string;
  status: AssemblyStatus;
  documentCount: number;
  createdAt: string;
  closedAt: string | null;
}

export interface AssemblyDocument {
  id: string;
  type: AssemblyDocumentType;
  name: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadStatus: UploadStatus;
  uploadedAt: string;
  /** URL temporal de descarga; `null` mientras la subida no se verifica. */
  url: string | null;
}

export interface AssemblyDetail extends Assembly {
  documents: AssemblyDocument[];
  missingRequired: string[];
}

export interface DocumentUploadTarget {
  documentId: string;
  uploadUrl: string;
  contentType: string;
}

export type AssemblyList = Paginated<Assembly>;
