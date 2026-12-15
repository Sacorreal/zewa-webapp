"use server";

import { revalidatePath } from "next/cache";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { ApiError } from "@/lib/api/api-error";
import { parseDocumentEdit, parseDocumentUpload } from "@/lib/actions/parse-document-upload";
import { optionalFile, parseInput } from "@/lib/actions/parse-input";
import { CSV_IMPORT_TIMEOUT_MS, csvUploadBody } from "@/lib/api/csv-transfer.server";
import { zewaApi } from "@/lib/api/zewa-api.server";
import type { CsvImportResult } from "@/lib/forms/csv-import";
import type { UnitStructure } from "@/domains/property-structure/types/structure.types";
import { appendUnitLocationScheme, readUnitLocationScheme } from "@/lib/forms/unit-location-scheme";
import { PARKINGS_PER_UNIT_FIELD, readParkingsPerUnit } from "@/lib/forms/parkings-per-unit";
import { appendNamedDocuments, readNamedDocuments } from "@/lib/forms/named-documents";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import type {
  ClientCreated,
  ClientDetail,
  ClientList,
  ClientListQuery,
  ClientStats,
  ClientSummary,
  InvitationDelivery,
} from "../types/client.types";
import type { ContextDocument } from "@/domains/tenant-documents/types/tenant-document.types";
import { documentIdSchema } from "@/domains/tenant-documents/validations/tenant-document.schema";
import {
  changeStatusSchema,
  clientIdSchema,
  createClientSchema,
  structureUnitIdSchema,
  updateClientSchema,
} from "../validations/client.schema";

/**
 * Puente BFF entre el panel global y zewa-api. Cada función re-verifica la
 * sesión (las Server Actions son endpoints públicos) y nunca expone el token.
 */

const CLIENTS_PATH = "/admin/clients";

function assertClientId(id: string): void {
  parseInput(clientIdSchema, id);
}

function refreshAdminViews(): void {
  revalidatePath("/admin", "layout");
}

// ── Lecturas (Server Components) ──

export async function listClients(query: ClientListQuery): Promise<ClientList> {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<ClientList>(CLIENTS_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

export async function getClientStats(): Promise<ClientStats> {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<ClientStats>(`${CLIENTS_PATH}/stats`, config).then(({ data }) => data),
  );
}

/** `null` si el id no corresponde a un cliente (la página muestra 404). */
export async function getClient(id: string): Promise<ClientDetail | null> {
  await requireAdminSession();
  if (!clientIdSchema.safeParse(id).success) return null;
  try {
    return await withAdminSession((config) =>
      zewaApi.get<ClientDetail>(`${CLIENTS_PATH}/${id}`, config).then(({ data }) => data),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Esquema de ubicación y unidades del cliente, la fuente de los selectores del conjunto. */
export async function getClientStructure(id: string): Promise<UnitStructure> {
  await requireAdminSession();
  assertClientId(id);
  return withAdminSession((config) =>
    zewaApi.get<UnitStructure>(`${CLIENTS_PATH}/${id}/structure`, config).then(({ data }) => data),
  );
}

// ── Mutaciones ──

export async function createClient(formData: FormData): Promise<ActionResult<ClientCreated>> {
  return runAction(async () => {
    const input = parseInput(createClientSchema, {
      name: formData.get("name"),
      taxId: formData.get("taxId"),
      code: formData.get("code"),
      administratorEmail: formData.get("administratorEmail"),
      logo: optionalFile(formData.get("logo")),
      documents: readNamedDocuments(formData),
      location: readUnitLocationScheme(formData),
      parkingsPerUnit: readParkingsPerUnit(formData),
      structure: formData.get("structure"),
    });

    const body = new FormData();
    body.set("name", input.name);
    body.set("taxId", input.taxId);
    body.set("code", input.code);
    body.set("administratorEmail", input.administratorEmail);
    if (input.logo) body.set("logo", input.logo);
    body.set("structure", input.structure);
    appendNamedDocuments(body, input.documents);
    appendUnitLocationScheme(body, input.location);
    body.set(PARKINGS_PER_UNIT_FIELD, input.parkingsPerUnit);

    const created = await withAdminSession((config) =>
      zewaApi.post<ClientCreated>(CLIENTS_PATH, body, config).then(({ data }) => data),
    );
    refreshAdminViews();
    return created;
  });
}

export async function updateClient(
  id: string,
  formData: FormData,
): Promise<ActionResult<ClientSummary>> {
  return runAction(async () => {
    assertClientId(id);
    const input = parseInput(updateClientSchema, {
      name: formData.get("name"),
      taxId: formData.get("taxId"),
      code: formData.get("code"),
      location: readUnitLocationScheme(formData),
      parkingsPerUnit: readParkingsPerUnit(formData),
      logo: optionalFile(formData.get("logo")),
      removeLogo: formData.get("removeLogo") === "true",
    });

    const body = new FormData();
    body.set("name", input.name);
    body.set("taxId", input.taxId);
    body.set("code", input.code);
    appendUnitLocationScheme(body, input.location);
    body.set(PARKINGS_PER_UNIT_FIELD, input.parkingsPerUnit);
    if (input.logo) body.set("logo", input.logo);
    else if (input.removeLogo) body.set("removeLogo", "true");

    const updated = await withAdminSession((config) =>
      zewaApi.patch<ClientSummary>(`${CLIENTS_PATH}/${id}`, body, config).then(({ data }) => data),
    );
    refreshAdminViews();
    return updated;
  });
}

export async function addClientDocument(
  id: string,
  formData: FormData,
): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    assertClientId(id);
    const body = parseDocumentUpload(formData);

    const document = await withAdminSession((config) =>
      zewaApi
        .post<ContextDocument>(`${CLIENTS_PATH}/${id}/documents`, body, config)
        .then(({ data }) => data),
    );
    refreshAdminViews();
    return document;
  });
}

export async function updateClientDocument(
  id: string,
  documentId: string,
  formData: FormData,
): Promise<ActionResult<ContextDocument>> {
  return runAction(async () => {
    assertClientId(id);
    parseInput(documentIdSchema, documentId);
    const body = parseDocumentEdit(formData);

    const document = await withAdminSession((config) =>
      zewaApi
        .patch<ContextDocument>(`${CLIENTS_PATH}/${id}/documents/${documentId}`, body, config)
        .then(({ data }) => data),
    );
    refreshAdminViews();
    return document;
  });
}

export async function removeClientDocument(
  id: string,
  documentId: string,
): Promise<ActionResult<void>> {
  return runAction(async () => {
    assertClientId(id);
    parseInput(documentIdSchema, documentId);
    await withAdminSession((config) =>
      zewaApi.delete(`${CLIENTS_PATH}/${id}/documents/${documentId}`, config),
    );
    refreshAdminViews();
  });
}

/** Agrega unidades a la estructura (las existentes no se duplican). */
export async function importClientStructure(
  id: string,
  formData: FormData,
): Promise<ActionResult<CsvImportResult>> {
  return runAction(async () => {
    assertClientId(id);
    const body = csvUploadBody(formData);
    const result = await withAdminSession((config) =>
      zewaApi
        .post<CsvImportResult>(`${CLIENTS_PATH}/${id}/structure/import`, body, {
          ...config,
          timeout: CSV_IMPORT_TIMEOUT_MS,
        })
        .then(({ data }) => data),
    );
    refreshAdminViews();
    return result;
  });
}

/** Retira una unidad sin personas ni poderes registrados (si no, zewa-api responde 409). */
export async function removeClientStructureUnit(
  id: string,
  propertyId: string,
): Promise<ActionResult<void>> {
  return runAction(async () => {
    assertClientId(id);
    parseInput(structureUnitIdSchema, propertyId);
    await withAdminSession((config) =>
      zewaApi.delete(`${CLIENTS_PATH}/${id}/structure/${propertyId}`, config),
    );
    refreshAdminViews();
  });
}

export async function changeClientStatus(
  id: string,
  status: "ACTIVE" | "SUSPENDED",
): Promise<ActionResult<ClientSummary>> {
  return runAction(async () => {
    assertClientId(id);
    const nextStatus = parseInput(changeStatusSchema, status);
    const updated = await withAdminSession((config) =>
      zewaApi
        .patch<ClientSummary>(`${CLIENTS_PATH}/${id}/status`, { status: nextStatus }, config)
        .then(({ data }) => data),
    );
    refreshAdminViews();
    return updated;
  });
}

export async function resendInvitation(id: string): Promise<ActionResult<InvitationDelivery>> {
  return runAction(async () => {
    assertClientId(id);
    const delivery = await withAdminSession((config) =>
      zewaApi
        .post<InvitationDelivery>(`${CLIENTS_PATH}/${id}/resend-invitation`, undefined, config)
        .then(({ data }) => data),
    );
    refreshAdminViews();
    return delivery;
  });
}

