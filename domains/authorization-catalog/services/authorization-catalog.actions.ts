"use server";

import { revalidatePath } from "next/cache";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import type {
  CatalogCapability,
  CatalogRole,
  CatalogRoleDetail,
} from "../types/authorization-catalog.types";
import {
  type CapabilityFormInput,
  type CapabilityQuery,
  capabilityFormSchema,
  capabilityIdSchema,
  roleCapabilitiesSchema,
  roleCodeSchema,
  type RoleFormInput,
  roleFormSchema,
} from "../validations/authorization-catalog.schema";

const ROLES_PATH = "/admin/roles";
const CAPABILITIES_PATH = "/admin/capabilities";

/** Los cambios del catálogo se ven en todo el panel (conteos, roles por capacidad). */
function refreshCatalogViews(): void {
  revalidatePath("/admin/roles", "layout");
}

const adminGet = async <T>(path: string, params?: object): Promise<T> => {
  await requireAdminSession();
  return withAdminSession((config) =>
    zewaApi.get<T>(path, { ...config, params }).then(({ data }) => data),
  );
};

export async function listCatalogRoles(): Promise<CatalogRole[]> {
  return adminGet<CatalogRole[]>(ROLES_PATH);
}

export async function getCatalogRole(code: string): Promise<CatalogRoleDetail> {
  return adminGet<CatalogRoleDetail>(`${ROLES_PATH}/${roleCodeSchema.parse(code)}`);
}

export async function listCatalogCapabilities(query: CapabilityQuery = {}): Promise<CatalogCapability[]> {
  return adminGet<CatalogCapability[]>(CAPABILITIES_PATH, query);
}

export async function updateCatalogRole(
  code: string,
  values: RoleFormInput,
): Promise<ActionResult<CatalogRoleDetail>> {
  return runAction(async () => {
    const roleCode = parseInput(roleCodeSchema, code);
    const body = parseInput(roleFormSchema, values);
    const role = await withAdminSession((config) =>
      zewaApi.patch<CatalogRoleDetail>(`${ROLES_PATH}/${roleCode}`, body, config).then(({ data }) => data),
    );
    refreshCatalogViews();
    return role;
  });
}

export async function setCatalogRoleCapabilities(
  code: string,
  capabilityIds: string[],
): Promise<ActionResult<CatalogRoleDetail>> {
  return runAction(async () => {
    const roleCode = parseInput(roleCodeSchema, code);
    const body = parseInput(roleCapabilitiesSchema, { capabilityIds });
    const role = await withAdminSession((config) =>
      zewaApi
        .put<CatalogRoleDetail>(`${ROLES_PATH}/${roleCode}/capabilities`, body, config)
        .then(({ data }) => data),
    );
    refreshCatalogViews();
    return role;
  });
}

export async function createCatalogCapability(
  values: CapabilityFormInput,
): Promise<ActionResult<CatalogCapability>> {
  return runAction(async () => {
    const body = parseInput(capabilityFormSchema, values);
    const capability = await withAdminSession((config) =>
      zewaApi.post<CatalogCapability>(CAPABILITIES_PATH, body, config).then(({ data }) => data),
    );
    refreshCatalogViews();
    return capability;
  });
}

export async function updateCatalogCapability(
  id: string,
  values: CapabilityFormInput,
): Promise<ActionResult<CatalogCapability>> {
  return runAction(async () => {
    const capabilityId = parseInput(capabilityIdSchema, id);
    const body = parseInput(capabilityFormSchema, values);
    const capability = await withAdminSession((config) =>
      zewaApi
        .patch<CatalogCapability>(`${CAPABILITIES_PATH}/${capabilityId}`, body, config)
        .then(({ data }) => data),
    );
    refreshCatalogViews();
    return capability;
  });
}

export async function removeCatalogCapability(id: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    const capabilityId = parseInput(capabilityIdSchema, id);
    await withAdminSession((config) => zewaApi.delete(`${CAPABILITIES_PATH}/${capabilityId}`, config));
    refreshCatalogViews();
  });
}
