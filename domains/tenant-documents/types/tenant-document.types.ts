import type { ActionResult } from "@/lib/actions/action-result";

/**
 * Documento de contexto del agente de IA (de ZEWA o de un conjunto); `url` es
 * prefirmada y temporal.
 */
export interface ContextDocument {
  id: string;
  name: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
  url: string;
}

/**
 * Server Actions que operan sobre una biblioteca de documentos de contexto. Las
 * implementan el contexto global de ZEWA, el panel global (por cliente, con
 * `bind`) y la zona del conjunto.
 */
export type AddDocumentAction = (formData: FormData) => Promise<ActionResult<ContextDocument>>;
export type UpdateDocumentAction = (
  documentId: string,
  formData: FormData,
) => Promise<ActionResult<ContextDocument>>;
export type RemoveDocumentAction = (documentId: string) => Promise<ActionResult<void>>;

export interface DocumentActions {
  add: AddDocumentAction;
  update: UpdateDocumentAction;
  remove: RemoveDocumentAction;
}
