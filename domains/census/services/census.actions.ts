"use server";

import type { Occupant } from "@/domains/properties/types/property.types";
import { propertyIdSchema } from "@/domains/properties/validations/property.schema";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import {
  importTenantCsv,
  refreshTenantViews,
  tenantCall,
} from "@/lib/auth/tenant-call.server";
import type { CensusImportResult } from "../content/census-import";
import type { CensusList } from "../types/census.types";
import {
  type CensusListQuery,
  occupantFormSchema,
  occupantIdSchema,
  toOccupantPayload,
} from "../validations/occupant.schema";

/** Puente BFF del censo (propietarios, arrendatarios y residentes); el tenant lo resuelve zewa-api. */

const CENSUS_PATH = "/tenant/census";
const occupantPath = (id: string) => `/tenant/occupants/${parseInput(occupantIdSchema, id)}`;

export async function listCensus(query: CensusListQuery): Promise<CensusList> {
  return tenantCall((config) =>
    zewaApi.get<CensusList>(CENSUS_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

/** Registra a la persona como pendiente: no tiene acceso hasta confirmar sus datos. */
export async function registerOccupant(
  propertyId: string,
  input: unknown,
): Promise<ActionResult<Occupant>> {
  return runAction(async () => {
    const id = parseInput(propertyIdSchema, propertyId);
    const occupant = parseInput(occupantFormSchema, input);
    const body = { ...toOccupantPayload(occupant), email: occupant.email, relation: occupant.relation };
    const created = await tenantCall((config) =>
      zewaApi
        .post<Occupant>(`/tenant/properties/${id}/occupants`, body, config)
        .then(({ data }) => data),
    );
    refreshTenantViews();
    return created;
  });
}

export async function updateOccupant(id: string, input: unknown): Promise<ActionResult<Occupant>> {
  return runAction(async () => {
    const body = toOccupantPayload(parseInput(occupantFormSchema, input));
    const updated = await tenantCall((config) =>
      zewaApi.patch<Occupant>(occupantPath(id), body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return updated;
  });
}

export async function removeOccupant(id: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.delete(occupantPath(id), config));
    refreshTenantViews();
    return null;
  });
}

export async function importCensus(formData: FormData): Promise<ActionResult<CensusImportResult>> {
  return runAction(() => importTenantCsv<CensusImportResult>(`${CENSUS_PATH}/import`, formData));
}
