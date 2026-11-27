import {
  type AssemblyDocument,
  type AssemblyDocumentType,
  UPLOADABLE_DOCUMENT_TYPES,
  type UploadableDocumentType,
} from "../types/assembly.types";
import { DOCUMENT_TYPE_RULES } from "./assembly-labels";

/** Orden de presentación del expediente; los poderes unificados van junto a los poderes. */
export const DOCUMENT_DISPLAY_ORDER: readonly AssemblyDocumentType[] = [
  "CONVOCATION",
  "ATTENDANCE",
  "PROXY",
  "PROXIES_MERGED",
  "MINUTES",
  "AUDIT_REPORT",
  "RECORDING",
  "ANNEX",
];

export const uploadedDocuments = (documents: readonly AssemblyDocument[]) =>
  documents.filter(({ uploadStatus }) => uploadStatus === "UPLOADED");

/** Cuántos documentos verificados hay de cada tipo (los poderes unificados cuentan como poderes). */
export function countByType(documents: readonly AssemblyDocument[]): Record<UploadableDocumentType, number> {
  const counts = Object.fromEntries(UPLOADABLE_DOCUMENT_TYPES.map((type) => [type, 0])) as Record<
    UploadableDocumentType,
    number
  >;
  for (const { type } of uploadedDocuments(documents)) {
    counts[type === "PROXIES_MERGED" ? "PROXY" : type] += 1;
  }
  return counts;
}

/** Un tipo de cantidad única deja de estar disponible cuando ya tiene su documento. */
export const isTypeExhausted = (type: UploadableDocumentType, counts: Record<UploadableDocumentType, number>) =>
  !DOCUMENT_TYPE_RULES[type].multiple && counts[type] > 0;
