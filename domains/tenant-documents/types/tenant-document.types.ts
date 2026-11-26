import type { ActionResult } from "@/lib/actions/action-result";

/** Documento de contexto del agente de IA; `url` es prefirmada y temporal. */
export interface TenantDocument {
  id: string;
  name: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
  url: string;
}

/**
 * Server Actions que operan sobre los documentos de un conjunto. Las implementan
 * el panel global (por cliente, con `bind`) y la zona del conjunto.
 */
export type AddDocumentAction = (formData: FormData) => Promise<ActionResult<TenantDocument>>;
export type RemoveDocumentAction = (documentId: string) => Promise<ActionResult<void>>;
