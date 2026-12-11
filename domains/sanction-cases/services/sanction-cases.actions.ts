"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import {
  type BulkItemResult,
  type CaseActionResult,
  type SanctionCase,
  TENANT_ATTACHMENT_ROUTES,
  type TenantAttachmentOrigin,
  type UploadTarget,
} from "../types/sanction-case.types";
import {
  appealDecisionSchema,
  bulkActionSchema,
  caseIdSchema,
  declaredFileSchema,
  defenseDecisionSchema,
  judicialInquirySchema,
  judicialRulingSchema,
  markPaidSchema,
  measureApplicationSchema,
  noDefenseDecisionSchema,
  physicalNoticeSchema,
  physicalSubmissionSchema,
} from "../validations/sanction-case.schema";

/** Puente BFF del expediente sancionatorio (IPA y PSC) de la zona del conjunto. */

const casePath = (processId: string) =>
  `/tenant/sanction-processes/${caseIdSchema.parse(processId)}`;

// ── Lecturas ──

/** `null` si el proceso no tiene expediente (procesos sin flujo) o no existe. */
export async function getSanctionCase(processId: string): Promise<SanctionCase | null> {
  if (!caseIdSchema.safeParse(processId).success) return null;
  return orNotFound(
    () =>
      tenantCall((config) =>
        zewaApi.get<SanctionCase>(`${casePath(processId)}/case`, config).then(({ data }) => data),
      ),
    [404, 409],
  );
}

// ── Acciones del expediente ──

async function post<T>(path: string, body: object = {}): Promise<T> {
  const { data } = await tenantCall((config) => zewaApi.post<T>(path, body, config));
  refreshTenantViews();
  return data;
}

const ACTION_SCHEMAS = {
  "decisions/defense": defenseDecisionSchema,
  "decisions/no-defense": noDefenseDecisionSchema,
  "decisions/appeal": appealDecisionSchema,
  "judicial-inquiry": judicialInquirySchema,
  "judicial-ruling": judicialRulingSchema,
  "accounting/paid": markPaidSchema,
  "measure-application": measureApplicationSchema,
} as const;
export type CaseFormAction = keyof typeof ACTION_SCHEMAS;

/** Acción con formulario (decisiones, judicial, pago, medida): valida con el mismo esquema del formulario. */
export async function runCaseAction(
  processId: string,
  action: CaseFormAction,
  input: unknown,
): Promise<ActionResult<CaseActionResult>> {
  return runAction(() =>
    post<CaseActionResult>(`${casePath(processId)}/${action}`, parseInput(ACTION_SCHEMAS[action], input)),
  );
}

export type CaseSimpleAction = "accounting/charge" | "accounting/pending-payment";

export async function runSimpleCaseAction(
  processId: string,
  action: CaseSimpleAction,
): Promise<ActionResult<CaseActionResult>> {
  return runAction(() => post<CaseActionResult>(`${casePath(processId)}/${action}`));
}

export async function recordPhysicalNotice(
  processId: string,
  documentId: string,
  input: unknown,
): Promise<ActionResult<void>> {
  return runAction(() =>
    post<void>(
      `${casePath(processId)}/documents/${caseIdSchema.parse(documentId)}/physical-notices`,
      parseInput(physicalNoticeSchema, input),
    ),
  );
}

/** Escrito radicado en físico (descargos o reposición) que registra la administración. */
export async function recordPhysicalSubmission(
  processId: string,
  input: unknown,
): Promise<ActionResult<CaseActionResult>> {
  return runAction(() =>
    post<CaseActionResult>(
      `${casePath(processId)}/submissions/physical`,
      parseInput(physicalSubmissionSchema, input),
    ),
  );
}

export async function runBulkCaseAction(input: unknown): Promise<ActionResult<BulkItemResult[]>> {
  return runAction(() =>
    post<BulkItemResult[]>("/tenant/sanction-processes/bulk", parseInput(bulkActionSchema, input)),
  );
}

// ── Soportes (subida directa) ──

const attachmentsPath = (processId: string, origin: TenantAttachmentOrigin) =>
  `${casePath(processId)}/attachments/${TENANT_ATTACHMENT_ROUTES[origin]}`;

export async function requestCaseAttachment(
  processId: string,
  origin: TenantAttachmentOrigin,
  input: unknown,
): Promise<ActionResult<UploadTarget>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<UploadTarget>(
        attachmentsPath(processId, origin),
        parseInput(declaredFileSchema, input),
        config,
      ),
    );
    return data;
  });
}

export async function confirmCaseAttachment(
  processId: string,
  origin: TenantAttachmentOrigin,
  attachmentId: string,
): Promise<ActionResult<void>> {
  return runAction(() =>
    post<void>(`${attachmentsPath(processId, origin)}/${caseIdSchema.parse(attachmentId)}/confirm`),
  );
}

export async function cancelCaseAttachment(
  processId: string,
  origin: TenantAttachmentOrigin,
  attachmentId: string,
): Promise<ActionResult<void>> {
  return runAction(async () => {
    await tenantCall((config) =>
      zewaApi.delete(`${attachmentsPath(processId, origin)}/${caseIdSchema.parse(attachmentId)}`, config),
    );
  });
}
