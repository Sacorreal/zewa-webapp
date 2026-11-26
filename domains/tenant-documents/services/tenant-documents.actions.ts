"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseDocumentUpload } from "@/lib/actions/parse-document-upload";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantAdminCall } from "@/lib/auth/tenant-admin.server";
import type { TenantDocument } from "../types/tenant-document.types";
import { documentIdSchema } from "../validations/tenant-document.schema";

/** Documentos de contexto del conjunto de la sesión (solo su administrador). */
const DOCUMENTS_PATH = "/tenant/documents";

export async function listTenantDocuments(): Promise<TenantDocument[]> {
  return tenantAdminCall((config) =>
    zewaApi.get<TenantDocument[]>(DOCUMENTS_PATH, config).then(({ data }) => data),
  );
}

export async function addTenantDocument(formData: FormData): Promise<ActionResult<TenantDocument>> {
  return runAction(async () => {
    const body = parseDocumentUpload(formData);
    const document = await tenantAdminCall((config) =>
      zewaApi.post<TenantDocument>(DOCUMENTS_PATH, body, config).then(({ data }) => data),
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
