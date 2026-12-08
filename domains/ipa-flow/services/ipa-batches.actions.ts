"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { importTenantCsv, refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { CsvImportResult } from "@/lib/forms/csv-import";
import { declaredFileSchema } from "@/domains/sanction-cases/validations/sanction-case.schema";
import type { DirectUploadTarget } from "@/lib/uploads/direct-upload.client";
import type { IpaAssembly, IpaBatch, IpaBatchConfirmation, IpaBatchSummary } from "../types/ipa-batch.types";
import { createIpaBatchSchema, ipaBatchItemSchema, ipaIdSchema, reasonSchema } from "../validations/ipa-batch.schema";

/** Puente BFF de la apertura de procesos IPA (listados por asamblea). */

const BATCHES_PATH = "/tenant/ipa-batches";
const batchPath = (batchId: string) => `${BATCHES_PATH}/${ipaIdSchema.parse(batchId)}`;
const itemPath = (batchId: string, itemId: string) => `${batchPath(batchId)}/items/${ipaIdSchema.parse(itemId)}`;

const get = <T>(path: string) => tenantCall((config) => zewaApi.get<T>(path, config).then(({ data }) => data));

// ── Lecturas ──

export async function listEligibleAssemblies(): Promise<IpaAssembly[]> {
  return get<IpaAssembly[]>(`${BATCHES_PATH}/eligible-assemblies`);
}

export async function listIpaBatches(): Promise<IpaBatchSummary[]> {
  return get<IpaBatchSummary[]>(BATCHES_PATH);
}

export async function getIpaBatch(batchId: string): Promise<IpaBatch | null> {
  if (!ipaIdSchema.safeParse(batchId).success) return null;
  return orNotFound(() => get<IpaBatch>(batchPath(batchId)));
}

// ── Mutaciones ──

async function mutate<T>(call: () => Promise<{ data: T }>): Promise<T> {
  const { data } = await call();
  refreshTenantViews();
  return data;
}

export async function createIpaBatch(input: unknown): Promise<ActionResult<IpaBatch>> {
  return runAction(() =>
    mutate(() =>
      tenantCall((config) => zewaApi.post<IpaBatch>(BATCHES_PATH, parseInput(createIpaBatchSchema, input), config)),
    ),
  );
}

export async function addIpaBatchItem(batchId: string, input: unknown): Promise<ActionResult<IpaBatch>> {
  return runAction(() =>
    mutate(() =>
      tenantCall((config) =>
        zewaApi.post<IpaBatch>(`${batchPath(batchId)}/items`, parseInput(ipaBatchItemSchema, input), config),
      ),
    ),
  );
}

export async function updateIpaBatchItem(batchId: string, itemId: string, reason: unknown): Promise<ActionResult<IpaBatch>> {
  return runAction(() =>
    mutate(() =>
      tenantCall((config) =>
        zewaApi.patch<IpaBatch>(itemPath(batchId, itemId), { reason: parseInput(reasonSchema, reason) }, config),
      ),
    ),
  );
}

export async function removeIpaBatchItem(batchId: string, itemId: string): Promise<ActionResult<IpaBatch>> {
  return runAction(() => mutate(() => tenantCall((config) => zewaApi.delete<IpaBatch>(itemPath(batchId, itemId), config))));
}

export async function importIpaBatch(batchId: string, formData: FormData): Promise<ActionResult<CsvImportResult>> {
  return runAction(() => importTenantCsv(`${batchPath(batchId)}/items/import`, formData));
}

export async function discardIpaBatch(batchId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await mutate(() => tenantCall((config) => zewaApi.delete<void>(batchPath(batchId), config)));
  });
}

export async function confirmIpaBatch(batchId: string): Promise<ActionResult<IpaBatchConfirmation>> {
  return runAction(() =>
    mutate(() => tenantCall((config) => zewaApi.post<IpaBatchConfirmation>(`${batchPath(batchId)}/confirm`, {}, config))),
  );
}

// ── Prueba por unidad (subida directa) ──

export async function requestItemEvidence(
  batchId: string,
  itemId: string,
  input: unknown,
): Promise<ActionResult<DirectUploadTarget & { id: string }>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<DirectUploadTarget>(`${itemPath(batchId, itemId)}/evidence`, parseInput(declaredFileSchema, input), config),
    );
    return { ...data, id: itemId };
  });
}

export async function confirmItemEvidence(batchId: string, itemId: string): Promise<ActionResult<void>> {
  return runAction(() =>
    mutate(() => tenantCall((config) => zewaApi.post<void>(`${itemPath(batchId, itemId)}/evidence/confirm`, {}, config))),
  );
}

export async function removeItemEvidence(batchId: string, itemId: string): Promise<ActionResult<void>> {
  return runAction(() =>
    mutate(() => tenantCall((config) => zewaApi.delete<void>(`${itemPath(batchId, itemId)}/evidence`, config))),
  );
}
