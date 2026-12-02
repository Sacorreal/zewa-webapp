"use server";

import { getProperty } from "@/domains/properties/services/properties.actions";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import type { Paginated } from "@/lib/api/paginated";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { MemberSummary, ProxyAuthorization } from "../types/members.types";
import {
  proxyAuthorizationIdSchema,
  proxyAuthorizationSchema,
  type ProxyListQuery,
  type ReasonInput,
  reasonSchema,
} from "../validations/members.schema";
import { formValues, proxyAuthorizationBody } from "./members-form-data";

const PROXIES_PATH = "/tenant/proxy-authorizations";
const OWNER = "OWNER";

export interface PropertyOwner {
  occupantId: string;
  name: string;
  email: string;
}

export async function listProxyAuthorizations(query: ProxyListQuery): Promise<Paginated<ProxyAuthorization>> {
  return tenantCall((config) =>
    zewaApi
      .get<Paginated<ProxyAuthorization>>(PROXIES_PATH, { ...config, params: query })
      .then(({ data }) => data),
  );
}

/** Propietarios del censo del inmueble elegido: solo ellos otorgan poderes. */
export async function getPropertyOwners(propertyId: string): Promise<ActionResult<PropertyOwner[]>> {
  return runAction(async () => {
    const property = await getProperty(propertyId);
    return (property?.occupants ?? [])
      .filter(({ relation }) => relation === OWNER)
      .map(({ id, firstName, lastName, email }) => ({
        occupantId: id,
        name: [firstName, lastName].filter(Boolean).join(" ") || email,
        email,
      }));
  });
}

/** Personas vinculadas que pueden ser apoderadas (la búsqueda la hace zewa-api). */
export async function searchAttorneyCandidates(search: string): Promise<ActionResult<MemberSummary[]>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .get<Paginated<MemberSummary>>("/tenant/members", {
          ...config,
          params: { search: search.trim() || undefined, pageSize: 20 },
        })
        .then(({ data }) => data.items),
    ),
  );
}

export async function createProxyAuthorization(formData: FormData): Promise<ActionResult<ProxyAuthorization>> {
  return runAction(async () => {
    const body = proxyAuthorizationBody(parseInput(proxyAuthorizationSchema, formValues(formData)));
    const authorization = await tenantCall((config) =>
      zewaApi.post<ProxyAuthorization>(PROXIES_PATH, body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return authorization;
  });
}

export async function revokeProxyAuthorization(
  id: string,
  values: ReasonInput,
): Promise<ActionResult<ProxyAuthorization>> {
  return runAction(async () => {
    const authorizationId = parseInput(proxyAuthorizationIdSchema, id);
    const authorization = await tenantCall((config) =>
      zewaApi
        .post<ProxyAuthorization>(`${PROXIES_PATH}/${authorizationId}/revoke`, parseInput(reasonSchema, values), config)
        .then(({ data }) => data),
    );
    refreshTenantViews();
    return authorization;
  });
}
