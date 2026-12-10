"use server";

import type { AxiosRequestConfig } from "axios";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  CurrentFineSchedule,
  FineProposal,
  FineProposalSummary,
  FineScheduleContext,
  FineScheduleVersion,
} from "../types/fine-schedule.types";
import { type ConfirmFineScheduleInput, confirmFineScheduleSchema, fineIdSchema } from "../validations/fine-schedule.schema";

/** Puente BFF de la tabla de tasación (del conjunto o de una asamblea, con `assemblyId`). */

const SCHEDULES_PATH = "/tenant/fine-schedules";

const scopeParams = (assemblyId?: string | null) =>
  assemblyId ? { assemblyId: fineIdSchema.parse(assemblyId) } : undefined;

function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  return tenantCall((config: AxiosRequestConfig) =>
    zewaApi.get<T>(`${SCHEDULES_PATH}${path}`, { ...config, params }).then(({ data }) => data),
  );
}

export async function getFineScheduleContext(): Promise<FineScheduleContext> {
  return get<FineScheduleContext>("/context");
}

/** `null` si el alcance no tiene tabla confirmada (zewa-api responde sin cuerpo). */
export async function getCurrentFineSchedule(assemblyId?: string | null): Promise<CurrentFineSchedule | null> {
  const current = await get<CurrentFineSchedule | "">("/current", scopeParams(assemblyId));
  return current || null;
}

export async function getFineScheduleVersions(assemblyId?: string | null): Promise<FineScheduleVersion[]> {
  return get<FineScheduleVersion[]>("/versions", scopeParams(assemblyId));
}

export async function getFineScheduleVersion(scheduleId: string): Promise<FineScheduleVersion | null> {
  return orNotFound(() => get<FineScheduleVersion>(`/versions/${fineIdSchema.parse(scheduleId)}`), [400, 404]);
}

export async function getFineProposals(assemblyId?: string | null): Promise<FineProposalSummary[]> {
  return get<FineProposalSummary[]>("/proposals", scopeParams(assemblyId));
}

export async function getFineProposal(proposalId: string): Promise<FineProposal | null> {
  return orNotFound(() => get<FineProposal>(`/proposals/${fineIdSchema.parse(proposalId)}`), [400, 404]);
}

/** Para el sondeo mientras el agente trabaja. */
export async function pollFineProposal(proposalId: string): Promise<ActionResult<FineProposal | null>> {
  return runAction(() => getFineProposal(proposalId));
}

export async function requestFineProposal(assemblyId: string | null): Promise<ActionResult<FineProposal>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<FineProposal>(`${SCHEDULES_PATH}/proposals`, scopeParams(assemblyId) ?? {}, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function confirmFineSchedule(input: ConfirmFineScheduleInput): Promise<ActionResult<FineScheduleVersion>> {
  return runAction(async () => {
    const body = parseInput(confirmFineScheduleSchema, input);
    const { data } = await tenantCall((config) => zewaApi.post<FineScheduleVersion>(SCHEDULES_PATH, body, config));
    refreshTenantViews();
    return data;
  });
}
