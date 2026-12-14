"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import { declaredFileSchema } from "@/domains/sanction-cases/validations/sanction-case.schema";
import type { ConciliationRecordTarget, PscConciliationSummary } from "../types/psc-conciliation.types";
import { pscIdSchema } from "../validations/psc-case.schema";
import { conciliationHearingSchema, conciliationOutcomeSchema } from "../validations/psc-conciliation.schema";

/** Puente BFF de la conciliación previa ante el comité de convivencia (paso 5.3.1). */

const conciliationPath = (processId: string) => `/tenant/psc-cases/${pscIdSchema.parse(processId)}/conciliation`;

async function post(path: string, body: object = {}): Promise<void> {
  await tenantCall((config) => zewaApi.post(path, body, config));
  refreshTenantViews();
}

export async function getPscConciliations(): Promise<PscConciliationSummary[]> {
  return tenantCall((config) =>
    zewaApi.get<PscConciliationSummary[]>("/tenant/psc-conciliations", config).then(({ data }) => data),
  );
}

/** El comité programa o reprograma la audiencia: sale la invitación. */
export async function scheduleConciliationHearing(processId: string, input: unknown): Promise<ActionResult<void>> {
  return runAction(() => post(`${conciliationPath(processId)}/hearing`, parseInput(conciliationHearingSchema, input)));
}

export async function recordConciliationOutcome(processId: string, input: unknown): Promise<ActionResult<void>> {
  return runAction(() => post(`${conciliationPath(processId)}/outcome`, parseInput(conciliationOutcomeSchema, input)));
}

// ── Acta o escrito de renuncia (subida directa) ──

export async function requestConciliationRecord(
  processId: string,
  input: unknown,
): Promise<ActionResult<ConciliationRecordTarget>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .post<ConciliationRecordTarget>(
          `${conciliationPath(processId)}/attachments`,
          parseInput(declaredFileSchema, input),
          config,
        )
        .then(({ data }) => data),
    ),
  );
}

export async function confirmConciliationRecord(processId: string, attachmentId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await tenantCall((config) =>
      zewaApi.post(
        `${conciliationPath(processId)}/attachments/${pscIdSchema.parse(attachmentId)}/confirm`,
        {},
        config,
      ),
    );
  });
}

export async function cancelConciliationRecord(processId: string, attachmentId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await tenantCall((config) =>
      zewaApi.delete(`${conciliationPath(processId)}/attachments/${pscIdSchema.parse(attachmentId)}`, config),
    );
  });
}
