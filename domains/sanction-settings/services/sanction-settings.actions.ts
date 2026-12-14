"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  ConciliationStageView,
  CouncilAuthorityView,
  IpaFineSettingView,
  SanctionScheduleView,
} from "../types/sanction-settings.types";
import {
  conciliationStageSchema,
  councilAuthoritySchema,
  ipaFineSettingSchema,
} from "../validations/sanction-settings.schema";

/** Puente BFF de la configuración sancionatoria del conjunto. */

const SETTINGS_PATH = "/tenant/sanction-settings";

export async function getSanctionSchedule(): Promise<SanctionScheduleView> {
  return tenantCall((config) =>
    zewaApi.get<SanctionScheduleView>(`${SETTINGS_PATH}/schedule`, config).then(({ data }) => data),
  );
}

export async function getIpaFineSetting(): Promise<IpaFineSettingView> {
  return tenantCall((config) =>
    zewaApi.get<IpaFineSettingView>(`${SETTINGS_PATH}/ipa-fine`, config).then(({ data }) => data),
  );
}

export async function updateIpaFineSetting(input: unknown): Promise<ActionResult<IpaFineSettingView>> {
  return runAction(async () => {
    const body = parseInput(ipaFineSettingSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.put<IpaFineSettingView>(`${SETTINGS_PATH}/ipa-fine`, body, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function getCouncilAuthority(): Promise<CouncilAuthorityView> {
  return tenantCall((config) =>
    zewaApi.get<CouncilAuthorityView>(`${SETTINGS_PATH}/council-authority`, config).then(({ data }) => data),
  );
}

export async function updateCouncilAuthority(input: unknown): Promise<ActionResult<CouncilAuthorityView>> {
  return runAction(async () => {
    const body = parseInput(councilAuthoritySchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.put<CouncilAuthorityView>(`${SETTINGS_PATH}/council-authority`, body, config),
    );
    refreshTenantViews();
    return data;
  });
}

export async function getConciliationStage(): Promise<ConciliationStageView> {
  return tenantCall((config) =>
    zewaApi.get<ConciliationStageView>(`${SETTINGS_PATH}/conciliation-stage`, config).then(({ data }) => data),
  );
}

/** Habilita o deshabilita la etapa (CA-12: 409 si no hay comité o si la tabla la exige). */
export async function updateConciliationStage(input: unknown): Promise<ActionResult<ConciliationStageView>> {
  return runAction(async () => {
    const body = parseInput(conciliationStageSchema, input);
    const { data } = await tenantCall((config) =>
      zewaApi.put<ConciliationStageView>(`${SETTINGS_PATH}/conciliation-stage`, body, config),
    );
    refreshTenantViews();
    return data;
  });
}
