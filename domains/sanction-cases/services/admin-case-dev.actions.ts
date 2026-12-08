"use server";

import { z } from "zod";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import { overrideCaseStatusSchema } from "../validations/sanction-case.schema";

/** Solo desarrollo: zewa-api solo monta el endpoint en sus ambientes de prueba. */


export async function overrideCaseStatus(clientId: string, input: unknown): Promise<ActionResult<void>> {
  return runAction(async () => {
    await requireAdminSession();
    const { processId, ...body } = parseInput(overrideCaseStatusSchema, input);
    const client = parseInput(z.uuid(), clientId);
    await withAdminSession((config) =>
      zewaApi.put(`/admin/clients/${client}/sanction-processes/${processId}/status`, body, config),
    );
  });
}
