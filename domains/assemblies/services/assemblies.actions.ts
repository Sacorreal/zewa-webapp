"use server";

import type { AxiosRequestConfig } from "axios";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { orNotFound } from "@/lib/api/or-not-found";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { z } from "zod";
import type { AssemblyDetail, AssemblyList, UploadTarget } from "../types/assembly.types";
import {
  type AssemblyListQuery,
  assemblyIdSchema,
  assemblySchema,
  documentUploadRequestSchema,
  proxyUploadRequestSchema,
} from "../validations/assembly.schema";

/**
 * Puente BFF de las asambleas. Solo viajan datos JSON: los archivos suben del
 * navegador directo al storage con la URL que entrega zewa-api.
 */

const ASSEMBLIES_PATH = "/tenant/assemblies";

/** Colecciones de archivos del expediente que suben directo al storage. */
type UploadCollection = "documents" | "proxies";

const assemblyPath = (id: string) => `${ASSEMBLIES_PATH}/${parseInput(assemblyIdSchema, id)}`;
const uploadsPath = (id: string, collection: UploadCollection) => `${assemblyPath(id)}/${collection}`;
const uploadPath = (id: string, collection: UploadCollection, uploadId: string) =>
  `${uploadsPath(id, collection)}/${parseInput(assemblyIdSchema, uploadId)}`;

/** POST/PATCH que devuelve el expediente actualizado y refresca las vistas. */
function mutateAssembly(
  send: (config: AxiosRequestConfig) => Promise<{ data: AssemblyDetail }>,
): Promise<ActionResult<AssemblyDetail>> {
  return runAction(async () => {
    const { data } = await tenantCall(send);
    refreshTenantViews();
    return data;
  });
}

// ── Lecturas (Server Components) ──

export async function listAssemblies(query: AssemblyListQuery): Promise<AssemblyList> {
  return tenantCall((config) =>
    zewaApi.get<AssemblyList>(ASSEMBLIES_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

/** `null` si la asamblea no existe en el conjunto (la página muestra 404). */
export async function getAssembly(id: string): Promise<AssemblyDetail | null> {
  if (!assemblyIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantCall((config) =>
      zewaApi.get<AssemblyDetail>(assemblyPath(id), config).then(({ data }) => data),
    ),
  );
}

// ── Mutaciones ──

export async function createAssembly(input: unknown): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.post<AssemblyDetail>(ASSEMBLIES_PATH, parseInput(assemblySchema, input), config),
  );
}

export async function updateAssembly(id: string, input: unknown): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.patch<AssemblyDetail>(assemblyPath(id), parseInput(assemblySchema, input), config),
  );
}

/** Reserva la subida (pendiente) y devuelve la URL prefirmada para el `PUT` del navegador. */
function requestUpload(
  id: string,
  collection: UploadCollection,
  schema: z.ZodType,
  input: unknown,
): Promise<ActionResult<UploadTarget>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .post<UploadTarget>(uploadsPath(id, collection), parseInput(schema, input), config)
        .then(({ data }) => data),
    ),
  );
}

function confirmUpload(
  id: string,
  collection: UploadCollection,
  uploadId: string,
): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.post<AssemblyDetail>(`${uploadPath(id, collection, uploadId)}/confirm`, undefined, config),
  );
}

/** Solo retira una subida sin verificar; zewa-api responde 409 si ya está en el expediente. */
function cancelUpload(id: string, collection: UploadCollection, uploadId: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.delete(uploadPath(id, collection, uploadId), config));
    refreshTenantViews();
    return null;
  });
}

export async function requestDocumentUpload(id: string, input: unknown): Promise<ActionResult<UploadTarget>> {
  return requestUpload(id, "documents", documentUploadRequestSchema, input);
}

export async function confirmDocumentUpload(id: string, documentId: string): Promise<ActionResult<AssemblyDetail>> {
  return confirmUpload(id, "documents", documentId);
}

export async function cancelDocumentUpload(id: string, documentId: string): Promise<ActionResult<null>> {
  return cancelUpload(id, "documents", documentId);
}

export async function requestProxyUpload(id: string, input: unknown): Promise<ActionResult<UploadTarget>> {
  return requestUpload(id, "proxies", proxyUploadRequestSchema, input);
}

export async function confirmProxyUpload(id: string, proxyId: string): Promise<ActionResult<AssemblyDetail>> {
  return confirmUpload(id, "proxies", proxyId);
}

export async function cancelProxyUpload(id: string, proxyId: string): Promise<ActionResult<null>> {
  return cancelUpload(id, "proxies", proxyId);
}

export async function closeAssembly(id: string): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.post<AssemblyDetail>(`${assemblyPath(id)}/close`, undefined, config),
  );
}
