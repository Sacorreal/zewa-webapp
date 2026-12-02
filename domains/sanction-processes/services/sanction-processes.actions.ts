"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { orNotFound } from "@/lib/api/or-not-found";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  SanctionNumbering,
  SanctionProcess,
  SanctionProcessList,
} from "../types/sanction-process.types";
import {
  numberingRequestSchema,
  type SanctionListQuery,
  sanctionProcessIdSchema,
} from "../validations/sanction-process.schema";

/** Puente BFF de los procesos sancionatorios del conjunto. */

const PROCESSES_PATH = "/tenant/sanction-processes";
const NUMBERING_PATH = `${PROCESSES_PATH}/numbering`;

// ── Lecturas (Server Components) ──

export async function listSanctionProcesses(query: SanctionListQuery): Promise<SanctionProcessList> {
  return tenantCall((config) =>
    zewaApi
      .get<SanctionProcessList>(PROCESSES_PATH, { ...config, params: query })
      .then(({ data }) => data),
  );
}

/** `null` si el proceso no existe en el conjunto (la página muestra 404). */
export async function getSanctionProcess(id: string): Promise<SanctionProcess | null> {
  if (!sanctionProcessIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantCall((config) =>
      zewaApi.get<SanctionProcess>(`${PROCESSES_PATH}/${id}`, config).then(({ data }) => data),
    ),
  );
}

export async function getSanctionNumbering(): Promise<SanctionNumbering[]> {
  return tenantCall((config) =>
    zewaApi.get<SanctionNumbering[]>(NUMBERING_PATH, config).then(({ data }) => data),
  );
}

// ── Mutaciones ──

export async function configureSanctionNumbering(
  input: unknown,
): Promise<ActionResult<SanctionNumbering>> {
  return runAction(async () => {
    const { type, nextNumber } = parseInput(numberingRequestSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.put<SanctionNumbering>(`${NUMBERING_PATH}/${type}`, { nextNumber }, config),
    );
    refreshTenantViews();
    return data;
  });
}
