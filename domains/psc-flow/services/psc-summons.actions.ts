"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { PscSummonsPreview } from "../types/psc-summons.types";
import { pscIdSchema } from "../validations/psc-case.schema";

/** Puente BFF de la fijación del valor y la citación a descargos PSC (pasos 5.4 y 5.5). */

const summonsPath = (processId: string) => `/tenant/psc-cases/${pscIdSchema.parse(processId)}/summons`;

export async function getPscSummonsPreview(processId: string): Promise<ActionResult<PscSummonsPreview>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi.get<PscSummonsPreview>(`${summonsPath(processId)}/preview`, config).then(({ data }) => data),
    ),
  );
}

/** Un consejero fija el valor (o la medida) y envía la citación: queda inmutable. */
export async function confirmPscSummons(processId: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.post(summonsPath(processId), {}, config));
    refreshTenantViews();
  });
}
