"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  ClassificationOptions,
  ClassificationSelection,
  ConductEvaluation,
  FineClassification,
} from "../types/psc-classification.types";
import { confirmClassificationBody, confirmClassificationSchema } from "../validations/psc-classification.schema";
import { voidReasonSchema, pscIdSchema } from "../validations/psc-case.schema";

/** Puente BFF de la clasificación del hecho PSC y su confirmación por el Consejo (pasos 5.2 y 5.3). */

const processPath = (processId: string) => `/tenant/sanction-processes/${pscIdSchema.parse(processId)}`;
const pscPath = (processId: string) => `/tenant/psc-cases/${pscIdSchema.parse(processId)}`;

const get = <T>(path: string, params?: Record<string, string | undefined>) =>
  tenantCall((config) => zewaApi.get<T>(path, { ...config, params }).then(({ data }) => data));

const post = <T>(path: string, body: object = {}) =>
  tenantCall((config) => zewaApi.post<T>(path, body, config).then(({ data }) => data));

/** Última clasificación pedida (o `null` si no hay). */
export async function getLatestClassification(processId: string): Promise<ActionResult<FineClassification | null>> {
  return runAction(async () => {
    const [latest] = await get<{ id: string }[]>(`${processPath(processId)}/fine-classifications`);
    return latest ? get<FineClassification>(`${processPath(processId)}/fine-classifications/${latest.id}`) : null;
  });
}

export async function requestClassification(processId: string): Promise<ActionResult<FineClassification>> {
  return runAction(() => post<FineClassification>(`${processPath(processId)}/fine-classifications`));
}

export async function getClassificationOptions(
  processId: string,
  classificationId: string | null,
): Promise<ActionResult<ClassificationOptions>> {
  return runAction(() =>
    get<ClassificationOptions>(`${processPath(processId)}/fine-classification/options`, {
      classificationId: classificationId ?? undefined,
    }),
  );
}

/** Cálculo y conciliación de la combinación elegida, antes de confirmar. */
export async function simulateClassification(
  processId: string,
  { classificationId, conductKey, modifierKeys }: ClassificationSelection,
): Promise<ActionResult<ConductEvaluation>> {
  return runAction(() =>
    get<ConductEvaluation>(`${processPath(processId)}/fine-classification/simulation`, {
      classificationId: classificationId ?? undefined,
      conductKey,
      modifierKeys: modifierKeys.join(",") || undefined,
    }),
  );
}

export async function confirmPscClassification(processId: string, input: unknown): Promise<ActionResult<void>> {
  return runAction(async () => {
    const body = confirmClassificationBody(parseInput(confirmClassificationSchema, input));
    await post<void>(`${pscPath(processId)}/classification`, body);
    refreshTenantViews();
  });
}

/** El Consejo descarta el proceso: el hecho no es sancionable (ANULADO). */
export async function discardPscCase(processId: string, reason: unknown): Promise<ActionResult<void>> {
  return runAction(async () => {
    const body = { reason: parseInput(voidReasonSchema, reason) };
    await post<void>(`${pscPath(processId)}/discard`, body);
    refreshTenantViews();
  });
}
