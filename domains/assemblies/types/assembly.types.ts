import type { Paginated } from "@/lib/api/paginated";

export const ASSEMBLY_TYPES = ["ORDINARY", "EXTRAORDINARY"] as const;
export type AssemblyType = (typeof ASSEMBLY_TYPES)[number];

/** Borrador (datos editables) → En carga (solo agregar documentos) → Cerrado (inmutable). */
export const ASSEMBLY_STATUSES = ["DRAFT", "IN_PROGRESS", "CLOSED"] as const;
export type AssemblyStatus = (typeof ASSEMBLY_STATUSES)[number];

/**
 * Tipos que carga el administrador; `PROXIES_MERGED` lo genera zewa-api al cerrar.
 * Los poderes no son documentos: se registran por inmueble (`AssemblyProxy`).
 */
export const UPLOADABLE_DOCUMENT_TYPES = [
  "CONVOCATION",
  "ATTENDANCE",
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

/** Datos comunes de un archivo del expediente (documento o poder). */
export interface UploadedFile {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadStatus: UploadStatus;
  uploadedAt: string;
  /** URL temporal de descarga; `null` mientras la subida no se verifica. */
  url: string | null;
}

export interface AssemblyDocument extends UploadedFile {
  type: AssemblyDocumentType;
  name: string;
}

/** Poder con el que se representó un inmueble; de solo lectura una vez verificado. */
export interface AssemblyProxy extends UploadedFile {
  propertyId: string;
  section: string | null;
  unit: string;
}

export interface AssemblyDetail extends Assembly {
  documents: AssemblyDocument[];
  /** Ordenados por agrupación y unidad. */
  proxies: AssemblyProxy[];
  missingRequired: string[];
}

export interface UploadTarget {
  /** Id del documento o del poder reservado. */
  id: string;
  uploadUrl: string;
  contentType: string;
}

export type AssemblyList = Paginated<Assembly>;
