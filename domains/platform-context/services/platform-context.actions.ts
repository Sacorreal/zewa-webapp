"use server";

import type { ContextDocument } from "@/domains/tenant-documents/types/tenant-document.types";
import type { MinimumWage } from "../types/minimum-wage.types";
import {
  type MinimumWageInput,
  minimumWageSchema,
  minimumWageYearSchema,
} from "../validations/minimum-wage.schema";
import { documentIdSchema } from "@/domains/tenant-documents/validations/tenant-document.schema";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseDocumentEdit, parseDocumentUpload } from "@/lib/actions/parse-document-upload";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import { tenantCall } from "@/lib/auth/tenant-call.server";
import { revalidatePath } from "next/cache";

/** Contexto global de ZEWA (solo SUPERADMIN). */
const PLATFORM_DOCUMENTS_PATH = "/admin/context/documents";
/** SMMLV por año: valor de referencia global del tasador de multas. */
const MINIMUM_WAGES_PATH = "/admin/context/minimum-wages";
/** Consulta de solo lectura desde la zona del conjunto. */
const TENANT_PLATFORM_DOCUMENTS_PATH = "/tenant/platform-documents";

function refreshPlatformContextViews(): void {
  revalidatePath("/admin", "layout");
}

export async function listPlatformDocuments(): Promise<ContextDocument[]> {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<ContextDocument[]>(PLATFORM_DOCUMENTS_PATH, config).then(({ data }) => data),
  );
}

export async function listPlatformDocumentsForTenant(): Promise<ContextDocument[]> {
  return tenantCall((config) =>
    zewaApi
      .get<ContextDocument[]>(TENANT_PLATFORM_DOCUMENTS_PATH, config)
      .then(({ data }) => data),
  );
}

export async function addPlatformDocument(
  formData: FormData,
): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    const body = parseDocumentUpload(formData);
    const document = await withAdminSession((config) =>
      zewaApi
        .post<ContextDocument>(PLATFORM_DOCUMENTS_PATH, body, config)
        .then(({ data }) => data),
    );
    refreshPlatformContextViews();
    return document;
  });
}

export async function updatePlatformDocument(
  documentId: string,
  formData: FormData,
): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    parseInput(documentIdSchema, documentId);
    const body = parseDocumentEdit(formData);
    const document = await withAdminSession((config) =>
      zewaApi
        .patch<ContextDocument>(`${PLATFORM_DOCUMENTS_PATH}/${documentId}`, body, config)
        .then(({ data }) => data),
    );
    refreshPlatformContextViews();
    return document;
  });
}

export async function removePlatformDocument(documentId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    parseInput(documentIdSchema, documentId);
    await withAdminSession((config) =>
      zewaApi.delete(`${PLATFORM_DOCUMENTS_PATH}/${documentId}`, config),
    );
    refreshPlatformContextViews();
  });
}

export async function listMinimumWages(): Promise<MinimumWage[]> {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<MinimumWage[]>(MINIMUM_WAGES_PATH, config).then(({ data }) => data),
  );
}

export async function setMinimumWage(input: MinimumWageInput): Promise<ActionResult<MinimumWage>> {
  return runAction(async () => {
    const { year, amount } = parseInput(minimumWageSchema, input);
    const saved = await withAdminSession((config) =>
      zewaApi
        .put<MinimumWage>(`${MINIMUM_WAGES_PATH}/${year}`, { amount }, config)
        .then(({ data }) => data),
    );
    refreshPlatformContextViews();
    return saved;
  });
}

export async function removeMinimumWage(year: number): Promise<ActionResult<void>> {
  return runAction(async () => {
    const validYear = parseInput(minimumWageYearSchema, year);
    await withAdminSession((config) => zewaApi.delete(`${MINIMUM_WAGES_PATH}/${validYear}`, config));
    refreshPlatformContextViews();
  });
}
