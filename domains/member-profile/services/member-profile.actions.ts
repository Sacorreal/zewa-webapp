"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { optionalFile, parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { MemberProfile, MemberSignature } from "../types/member-profile.types";
import {
  changePasswordRequestSchema,
  memberContactSchema,
  memberSignatureSchema,
} from "../validations/member-profile.schema";

/** Puente BFF de «Mi perfil»: zewa-api toma la persona de la sesión, nunca de estos cuerpos. */

const PROFILE_PATH = "/tenant/me/profile";
const SIGNATURE_PATH = "/tenant/me/signature";
const PASSWORD_PATH = "/auth/me/password";

// ── Lecturas (Server Components) ──

export async function getMyProfile(): Promise<MemberProfile> {
  return tenantCall((config) => zewaApi.get<MemberProfile>(PROFILE_PATH, config).then(({ data }) => data));
}

export async function getMySignature(): Promise<MemberSignature> {
  return tenantCall((config) => zewaApi.get<MemberSignature>(SIGNATURE_PATH, config).then(({ data }) => data));
}

// ── Mutaciones ──

export async function updateMyContact(input: unknown): Promise<ActionResult<MemberProfile>> {
  return runAction(async () => {
    const body = parseInput(memberContactSchema, input);
    const { data } = await tenantCall((config) => zewaApi.patch<MemberProfile>(PROFILE_PATH, body, config));
    refreshTenantViews();
    return data;
  });
}

export async function changeMyPassword(input: unknown): Promise<ActionResult<void>> {
  return runAction(async () => {
    const body = parseInput(changePasswordRequestSchema, input);
    await tenantCall((config) => zewaApi.post(PASSWORD_PATH, body, config));
  });
}

export async function uploadMySignature(formData: FormData): Promise<ActionResult<MemberSignature>> {
  return runAction(async () => {
    const { file } = parseInput(memberSignatureSchema, { file: optionalFile(formData.get("file")) });
    const body = new FormData();
    body.set("file", file);
    const { data } = await tenantCall((config) => zewaApi.put<MemberSignature>(SIGNATURE_PATH, body, config));
    refreshTenantViews();
    return data;
  });
}

export async function removeMySignature(): Promise<ActionResult<void>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.delete(SIGNATURE_PATH, config));
    refreshTenantViews();
  });
}
