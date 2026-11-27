"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseDocumentEdit, parseDocumentUpload } from "@/lib/actions/parse-document-upload";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantAdminCall } from "@/lib/auth/tenant-admin.server";
import type { ContextDocument } from "../types/tenant-document.types";
import { documentIdSchema } from "../validations/tenant-document.schema";

/** Documentos de contexto del conjunto de la sesión (solo su administrador). */
const DOCUMENTS_PATH = "/tenant/documents";

export async function listTenantDocuments(): Promise<ContextDocument[]> {
  return tenantAdminCall((config) =>
    zewaApi.get<ContextDocument[]>(DOCUMENTS_PATH, config).then(({ data }) => data),
  );
}

export async function addTenantDocument(formData: FormData): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    const body = parseDocumentUpload(formData);
    const document = await tenantAdminCall((config) =>
      zewaApi.post<ContextDocument>(DOCUMENTS_PATH, body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return document;
  });
}

export async function updateTenantDocument(
  documentId: string,
  formData: FormData,
): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    parseInput(documentIdSchema, documentId);
    const body = parseDocumentEdit(formData);
    const document = await tenantAdminCall((config) =>
      zewaApi
        .patch<ContextDocument>(`${DOCUMENTS_PATH}/${documentId}`, body, config)
        .then(({ data }) => data),
    );
    refreshTenantViews();
    return document;
  });
}

export async function removeTenantDocument(documentId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    parseInput(documentIdSchema, documentId);
    await tenantAdminCall((config) => zewaApi.delete(`${DOCUMENTS_PATH}/${documentId}`, config));
    refreshTenantViews();
  });
}
