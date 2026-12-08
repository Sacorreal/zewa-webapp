"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { tenantCall } from "@/lib/auth/tenant-call.server";
import type { DefenseAnalysis, DefenseStage } from "../types/sanction-case.types";
import { caseIdSchema } from "../validations/sanction-case.schema";

/** Asistencia IA del Consejo: análisis de los descargos o del recurso. */

const analysesPath = (processId: string) =>
  `/tenant/sanction-processes/${caseIdSchema.parse(processId)}/defense-analyses`;

/** Último análisis de la etapa, o `null` si no se ha pedido. */
export async function getLatestDefenseAnalysis(
  processId: string,
  stage: DefenseStage,
): Promise<ActionResult<DefenseAnalysis | null>> {
  return runAction(async () => {
    const list = await tenantCall((config) =>
      zewaApi.get<DefenseAnalysis[]>(analysesPath(processId), config).then(({ data }) => data),
    );
    const latest = list.find((analysis) => analysis.stage === stage);
    if (!latest) return null;
    return tenantCall((config) =>
      zewaApi
        .get<DefenseAnalysis>(`${analysesPath(processId)}/${latest.id}`, config)
        .then(({ data }) => data),
    );
  });
}

export async function requestDefenseAnalysis(
  processId: string,
  stage: DefenseStage,
): Promise<ActionResult<DefenseAnalysis>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .post<DefenseAnalysis>(analysesPath(processId), { stage }, config)
        .then(({ data }) => data),
    ),
  );
}
