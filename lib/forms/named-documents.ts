import { DOCUMENT_NAME_MAX_LENGTH, type NamedDocumentInput } from "@/lib/validation/document";

/** Nombre sugerido a partir del archivo: «reglamento_ph-2024.pdf» → «reglamento ph 2024». */
export function suggestDocumentName(file: File): string {
  const dotIndex = file.name.lastIndexOf(".");
  const baseName = dotIndex > 0 ? file.name.slice(0, dotIndex) : file.name;
  return baseName.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, DOCUMENT_NAME_MAX_LENGTH);
}

/**
 * Contrato multipart de zewa-api para varios documentos: por cada uno, su
 * nombre en `documentNames` y su archivo en `documents`, en el mismo orden.
 */
const NAMES_FIELD = "documentNames";
const FILES_FIELD = "documents";

export function appendNamedDocuments(
  formData: FormData,
  documents: readonly NamedDocumentInput[],
): FormData {
  for (const { name, file } of documents) {
    formData.append(NAMES_FIELD, name);
    formData.append(FILES_FIELD, file);
  }
  return formData;
}

/** Valores crudos (sin validar) para pasarlos al esquema zod. */
export function readNamedDocuments(formData: FormData): Array<{ name: unknown; file: unknown }> {
  const names = formData.getAll(NAMES_FIELD);
  const files = formData.getAll(FILES_FIELD);
  return Array.from({ length: Math.max(names.length, files.length) }, (_, index) => ({
    name: names[index],
    file: files[index],
  }));
}
