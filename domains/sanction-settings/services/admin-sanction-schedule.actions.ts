"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import type { SanctionScheduleView } from "../types/sanction-settings.types";
import { sanctionScheduleSchema } from "../validations/sanction-settings.schema";

/** Cronograma sancionatorio de un cliente (solo el SUPERADMIN lo edita). */

const schedulePath = (clientId: string) => `/admin/clients/${parseInput(z.uuid(), clientId)}/sanction-schedule`;

export async function getClientSanctionSchedule(clientId: string): Promise<SanctionScheduleView> {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<SanctionScheduleView>(schedulePath(clientId), config).then(({ data }) => data),
  );
}

export async function updateClientSanctionSchedule(
  clientId: string,
  input: unknown,
): Promise<ActionResult<SanctionScheduleView>> {
  return runAction(async () => {
    await requireAdminSession();
    const body = parseInput(sanctionScheduleSchema, input);
    const { data } = await withAdminSession((config) =>
      zewaApi.put<SanctionScheduleView>(schedulePath(clientId), body, config),
    );
    revalidatePath("/admin", "layout");
    return data;
  });
}
