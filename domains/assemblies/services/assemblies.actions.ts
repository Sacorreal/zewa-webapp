"use server";

import type { AxiosRequestConfig } from "axios";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { orNotFound, refreshTenantViews, tenantAdminCall } from "@/lib/auth/tenant-admin.server";
import type {
  AssemblyDetail,
  AssemblyList,
  DocumentUploadTarget,
} from "../types/assembly.types";
import {
  type AssemblyListQuery,
  assemblyIdSchema,
  assemblySchema,
  documentUploadRequestSchema,
} from "../validations/assembly.schema";

/**
 * Puente BFF de las asambleas. Solo viajan datos JSON: los archivos suben del
 * navegador directo al storage con la URL que entrega zewa-api.
 */

const ASSEMBLIES_PATH = "/tenant/assemblies";

const assemblyPath = (id: string) => `${ASSEMBLIES_PATH}/${parseInput(assemblyIdSchema, id)}`;
const documentPath = (id: string, documentId: string) =>
  `${assemblyPath(id)}/documents/${parseInput(assemblyIdSchema, documentId)}`;

/** POST/PATCH que devuelve el expediente actualizado y refresca las vistas. */
function mutateAssembly(
  send: (config: AxiosRequestConfig) => Promise<{ data: AssemblyDetail }>,
): Promise<ActionResult<AssemblyDetail>> {
  return runAction(async () => {
    const { data } = await tenantAdminCall(send);
    refreshTenantViews();
    return data;
  });
}

// ── Lecturas (Server Components) ──

export async function listAssemblies(query: AssemblyListQuery): Promise<AssemblyList> {
  return tenantAdminCall((config) =>
    zewaApi.get<AssemblyList>(ASSEMBLIES_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

/** `null` si la asamblea no existe en el conjunto (la página muestra 404). */
export async function getAssembly(id: string): Promise<AssemblyDetail | null> {
  if (!assemblyIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantAdminCall((config) =>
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

export async function requestDocumentUpload(
  id: string,
  input: unknown,
): Promise<ActionResult<DocumentUploadTarget>> {
  return runAction(() =>
    tenantAdminCall((config) =>
      zewaApi
        .post<DocumentUploadTarget>(
          `${assemblyPath(id)}/documents`,
          parseInput(documentUploadRequestSchema, input),
          config,
        )
        .then(({ data }) => data),
    ),
  );
}

export async function confirmDocumentUpload(
  id: string,
  documentId: string,
): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.post<AssemblyDetail>(`${documentPath(id, documentId)}/confirm`, undefined, config),
  );
}

export async function cancelDocumentUpload(id: string, documentId: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantAdminCall((config) => zewaApi.delete(documentPath(id, documentId), config));
    refreshTenantViews();
    return null;
  });
}

export async function closeAssembly(id: string): Promise<ActionResult<AssemblyDetail>> {
  return mutateAssembly((config) =>
    zewaApi.post<AssemblyDetail>(`${assemblyPath(id)}/close`, undefined, config),
  );
}
