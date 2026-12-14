"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  CouncilCandidate,
  CouncilMember,
  CouncilSettings,
  PendingActivationsResult,
} from "../types/council.types";
import {
  appointCouncilMemberSchema,
  changeCouncilRoleSchema,
  councilIdSchema,
  councilSettingsSchema,
} from "../validations/council.schema";

/** Puente BFF del consejo de administración del conjunto. */

const COUNCIL_PATH = "/tenant/council";
const SETTINGS_PATH = `${COUNCIL_PATH}/settings`;
const memberPath = (id: string) => `${COUNCIL_PATH}/${parseInput(councilIdSchema, id)}`;

// ── Lecturas ──

/** Consejo vigente o, con `history`, todos los nombramientos. */
export async function listCouncil(history = false): Promise<CouncilMember[]> {
  return tenantCall((config) =>
    zewaApi
      .get<CouncilMember[]>(COUNCIL_PATH, { ...config, params: history ? { history: true } : {} })
      .then(({ data }) => data),
  );
}

export async function getCouncilCandidates(propertyId: string): Promise<ActionResult<CouncilCandidate[]>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .get<CouncilCandidate[]>(`${COUNCIL_PATH}/candidates`, {
          ...config,
          params: { propertyId: parseInput(councilIdSchema, propertyId) },
        })
        .then(({ data }) => data),
    ),
  );
}

export async function getCouncilSettings(): Promise<CouncilSettings> {
  return tenantCall((config) => zewaApi.get<CouncilSettings>(SETTINGS_PATH, config).then(({ data }) => data));
}

// ── Mutaciones ──

/** Registra, cambia o (vacío) quita el correo colectivo del consejo. */
export async function updateCouncilSettings(input: unknown): Promise<ActionResult<CouncilSettings>> {
  return runAction(async () => {
    const body = parseInput(councilSettingsSchema, input);
    const { data } = await tenantCall((config) => zewaApi.put<CouncilSettings>(SETTINGS_PATH, body, config));
    refreshTenantViews();
    return data;
  });
}

export async function appointCouncilMember(input: unknown): Promise<ActionResult<CouncilMember>> {
  return runAction(async () => {
    const body = parseInput(appointCouncilMemberSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.post<CouncilMember>(COUNCIL_PATH, body, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function changeCouncilRole(id: string, input: unknown): Promise<ActionResult<CouncilMember>> {
  return runAction(async () => {
    const body = parseInput(changeCouncilRoleSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.patch<CouncilMember>(memberPath(id), body, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function resendCouncilInvitation(id: string): Promise<ActionResult<CouncilMember>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<CouncilMember>(`${memberPath(id)}/resend`, {}, config),
    );
    refreshTenantViews();
    return data;
  });
}

/** Envía (o reenvía) la activación de la cuenta de un consejero en firme. */
export async function sendCouncilActivation(id: string): Promise<ActionResult<CouncilMember>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<CouncilMember>(`${memberPath(id)}/activation`, {}, config),
    );
    refreshTenantViews();
    return data;
  });
}

/** Envía la activación a todos los consejeros en firme que aún no tienen cuenta. */
export async function sendPendingCouncilActivations(): Promise<ActionResult<PendingActivationsResult>> {
  return runAction(async () => {
    const { data } = await tenantCall((config) =>
      zewaApi.post<PendingActivationsResult>(`${COUNCIL_PATH}/activations`, {}, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function removeCouncilMember(id: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.delete(memberPath(id), config));
    refreshTenantViews();
    return null;
  });
}
