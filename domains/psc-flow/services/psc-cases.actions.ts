"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { PscCase, PscEvidenceTarget, PscRequirements, PscUnit } from "../types/psc-case.types";
import {
  declaredEvidenceSchema,
  incidentBody,
  pscEvidenceDetailsSchema,
  pscIdSchema,
  pscIncidentSchema,
  registerPscCaseSchema,
  voidReasonSchema,
} from "../validations/psc-case.schema";

/** Puente BFF del registro del hecho de convivencia (FLUJO PSC, paso 5.1). */

const CASES_PATH = "/tenant/psc-cases";
const casePath = (processId: string) => `${CASES_PATH}/${pscIdSchema.parse(processId)}`;
const evidencePath = (processId: string, attachmentId: string) =>
  `${casePath(processId)}/evidence/${pscIdSchema.parse(attachmentId)}`;

const get = <T>(path: string) => tenantCall((config) => zewaApi.get<T>(path, config).then(({ data }) => data));

// ── Lecturas ──

export async function getPscRequirements(): Promise<PscRequirements> {
  return get<PscRequirements>(`${CASES_PATH}/requirements`);
}

/** Ficha del hecho; `null` si el proceso no es un PSC registrado por este flujo. */
export async function getPscCase(processId: string): Promise<PscCase | null> {
  if (!pscIdSchema.safeParse(processId).success) return null;
  return orNotFound(() => get<PscCase>(casePath(processId)));
}

/** Responsables, personas del censo y expedientes anteriores de la unidad elegida. */
export async function getPscUnit(propertyId: string): Promise<ActionResult<PscUnit>> {
  return runAction(() => get<PscUnit>(`${CASES_PATH}/units/${pscIdSchema.parse(propertyId)}`));
}

// ── Mutaciones ──

async function mutate<T>(call: () => Promise<{ data: T }>): Promise<T> {
  const { data } = await call();
  refreshTenantViews();
  return data;
}

export async function registerPscCase(input: unknown): Promise<ActionResult<{ id: string; code: string }>> {
  return runAction(() => {
    const values = parseInput(registerPscCaseSchema, input);
    const body = { ...incidentBody(values), propertyId: values.unit!.propertyId };
    return mutate(() => tenantCall((config) => zewaApi.post<{ id: string; code: string }>(CASES_PATH, body, config)));
  });
}

export async function updatePscCase(processId: string, input: unknown): Promise<ActionResult<void>> {
  return runAction(() => {
    const body = incidentBody(parseInput(pscIncidentSchema, input));
    return mutate(() => tenantCall((config) => zewaApi.put<void>(casePath(processId), body, config)));
  });
}

export async function voidPscCase(processId: string, reason: unknown): Promise<ActionResult<void>> {
  return runAction(() => {
    const body = { reason: parseInput(voidReasonSchema, reason) };
    return mutate(() => tenantCall((config) => zewaApi.post<void>(`${casePath(processId)}/void`, body, config)));
  });
}

export async function requestPscEvidence(processId: string, input: unknown): Promise<ActionResult<PscEvidenceTarget>> {
  return runAction(() => {
    const body = parseInput(declaredEvidenceSchema, input);
    return tenantCall((config) =>
      zewaApi.post<PscEvidenceTarget>(`${casePath(processId)}/evidence`, body, config).then(({ data }) => data),
    );
  });
}

export async function confirmPscEvidence(processId: string, attachmentId: string): Promise<ActionResult<void>> {
  return runAction(() =>
    mutate(() => tenantCall((config) => zewaApi.post<void>(`${evidencePath(processId, attachmentId)}/confirm`, {}, config))),
  );
}

export async function updatePscEvidence(
  processId: string,
  attachmentId: string,
  input: unknown,
): Promise<ActionResult<void>> {
  return runAction(() => {
    const body = parseInput(pscEvidenceDetailsSchema, input);
    return mutate(() => tenantCall((config) => zewaApi.patch<void>(evidencePath(processId, attachmentId), body, config)));
  });
}

/** Cancela una subida pendiente o quita una prueba confirmada (solo en REGISTRO). */
export async function removePscEvidence(processId: string, attachmentId: string): Promise<ActionResult<void>> {
  return runAction(() =>
    mutate(() => tenantCall((config) => zewaApi.delete<void>(evidencePath(processId, attachmentId), config))),
  );
}
