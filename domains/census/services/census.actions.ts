"use server";

import type { Occupant } from "@/domains/properties/types/property.types";
import { propertyIdSchema } from "@/domains/properties/validations/property.schema";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import {
  importTenantCsv,
  refreshTenantViews,
  tenantAdminCall,
} from "@/lib/auth/tenant-admin.server";
import type { CsvImportResult } from "@/lib/forms/csv-import";
import type { CensusList } from "../types/census.types";
import {
  type CensusListQuery,
  memberProfileSchema,
  occupantIdSchema,
  registerOccupantSchema,
  toProfilePayload,
} from "../validations/occupant.schema";

/** Puente BFF del censo (propietarios y arrendatarios); el tenant lo resuelve zewa-api. */

const CENSUS_PATH = "/tenant/census";
const occupantPath = (id: string) => `/tenant/occupants/${parseInput(occupantIdSchema, id)}`;

export async function listCensus(query: CensusListQuery): Promise<CensusList> {
  return tenantAdminCall((config) =>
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
    const occupant = parseInput(registerOccupantSchema, input);
    const body = { ...toProfilePayload(occupant), email: occupant.email, relation: occupant.relation };
    const created = await tenantAdminCall((config) =>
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
    const body = toProfilePayload(parseInput(memberProfileSchema, input));
    const updated = await tenantAdminCall((config) =>
      zewaApi.patch<Occupant>(occupantPath(id), body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return updated;
  });
}

export async function removeOccupant(id: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantAdminCall((config) => zewaApi.delete(occupantPath(id), config));
    refreshTenantViews();
    return null;
  });
}

export async function importCensus(formData: FormData): Promise<ActionResult<CsvImportResult>> {
  return runAction(() => importTenantCsv(`${CENSUS_PATH}/import`, formData));
}
