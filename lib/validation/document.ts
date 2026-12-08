import { z } from "zod";
import { isMarkdownFile, MARKDOWN_ACCEPT_ATTRIBUTE } from "./markdown";
import { isPdfFile, PDF_ACCEPT_ATTRIBUTE } from "./pdf";

/** Límites de zewa-api para documentos de contexto (PDF o Markdown). */
export const DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;
export const DOCUMENTS_TOTAL_MAX_BYTES = 50 * 1024 * 1024;
export const MAX_DOCUMENTS_PER_UPLOAD = 10;
export const DOCUMENT_NAME_MAX_LENGTH = 150;

export const CONTEXT_DOCUMENT_ACCEPT_ATTRIBUTE = `${PDF_ACCEPT_ATTRIBUTE},${MARKDOWN_ACCEPT_ATTRIBUTE}`;
export const CONTEXT_DOCUMENT_FORMATS_LABEL = "PDF o Markdown (.md)";

const isContextDocumentFile = (file: File): boolean => isPdfFile(file) || isMarkdownFile(file);

const documentName = z
  .string()
  .trim()
  .min(1, "Indica el nombre del documento.")
  .max(
    DOCUMENT_NAME_MAX_LENGTH,
    `El nombre del documento no puede superar ${DOCUMENT_NAME_MAX_LENGTH} caracteres.`,
  );

const documentFile = z
  .instanceof(File, { message: "Adjunta el documento." })
  .refine((file) => file.size > 0, "El documento está vacío.")
  .refine((file) => file.size <= DOCUMENT_MAX_BYTES, "El documento no puede superar 20 MB.")
  .refine(isContextDocumentFile, `El documento debe ser ${CONTEXT_DOCUMENT_FORMATS_LABEL}.`);

/** Un documento con el nombre que le da quien lo carga. */
export const namedDocumentSchema = z.object({ name: documentName, file: documentFile });

/** Edición: el nombre se conserva o cambia; el archivo, si llega, reemplaza al actual. */
export const documentEditSchema = z.object({ name: documentName, file: documentFile.optional() });

/** Lista opcional de documentos de una misma carga. */
export const namedDocumentsField = z
  .array(namedDocumentSchema)
  .max(
    MAX_DOCUMENTS_PER_UPLOAD,
    `Puedes cargar hasta ${MAX_DOCUMENTS_PER_UPLOAD} documentos a la vez.`,
  )
  .refine(
    (documents) =>
      documents.reduce((sum, { file }) => sum + file.size, 0) <= DOCUMENTS_TOTAL_MAX_BYTES,
    "Los documentos no pueden superar 50 MB en total.",
  );

export type NamedDocumentInput = z.infer<typeof namedDocumentSchema>;
export type DocumentEditInput = z.infer<typeof documentEditSchema>;
