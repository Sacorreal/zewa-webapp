"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { CouncilMinutesNumbering } from "../types/council-sessions.types";
import { councilMinutesNumberingRequestSchema } from "../validations/council-sessions.schema";

/** Puente BFF de las sesiones del Consejo. */

const SESSIONS_PATH = "/tenant/council-sessions";
const NUMBERING_PATH = `${SESSIONS_PATH}/numbering`;

// ── Lecturas (Server Components) ──

export async function getCouncilMinutesNumbering(): Promise<CouncilMinutesNumbering> {
  return tenantCall((config) =>
    zewaApi.get<CouncilMinutesNumbering>(NUMBERING_PATH, config).then(({ data }) => data),
  );
}

// ── Mutaciones ──

export async function configureCouncilMinutesNumbering(
  input: unknown,
): Promise<ActionResult<CouncilMinutesNumbering>> {
  return runAction(async () => {
    const body = parseInput(councilMinutesNumberingRequestSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.put<CouncilMinutesNumbering>(NUMBERING_PATH, body, config),
    );
    refreshTenantViews();
    return data;
  });
}
