"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { optionalFile, parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantAdminCall } from "@/lib/auth/tenant-admin.server";
import type { TenantProfile } from "../types/tenant-profile.types";
import { TENANT_PROFILE_TEXT_FIELDS, tenantProfileSchema } from "../validations/tenant-profile.schema";

const PROFILE_PATH = "/tenant/profile";

export async function getTenantProfile(): Promise<TenantProfile> {
  return tenantAdminCall((config) =>
    zewaApi.get<TenantProfile>(PROFILE_PATH, config).then(({ data }) => data),
  );
}

export async function updateTenantProfile(formData: FormData): Promise<ActionResult<TenantProfile>> {
  return runAction(async () => {
    const input = parseInput(tenantProfileSchema, {
      ...Object.fromEntries(TENANT_PROFILE_TEXT_FIELDS.map((key) => [key, formData.get(key) ?? ""])),
      logo: optionalFile(formData.get("logo")),
      removeLogo: formData.get("removeLogo") === "true",
    });

    const body = new FormData();
    for (const key of TENANT_PROFILE_TEXT_FIELDS) body.set(key, input[key]);
    if (input.logo) body.set("logo", input.logo);
    else if (input.removeLogo) body.set("removeLogo", "true");

    const updated = await tenantAdminCall((config) =>
      zewaApi.patch<TenantProfile>(PROFILE_PATH, body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return updated;
  });
}
