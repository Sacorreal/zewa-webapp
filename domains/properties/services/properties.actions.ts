"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { orNotFound } from "@/lib/api/or-not-found";
import { importTenantCsv, refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { CsvImportResult } from "@/lib/forms/csv-import";
import type {
  PropertiesSummary,
  Property,
  PropertyDetail,
  PropertyList,
} from "../types/property.types";
import {
  type PropertyListQuery,
  propertyIdSchema,
  updatePropertySchema,
} from "../validations/property.schema";

/**
 * Puente BFF de los inmuebles del conjunto; el tenant lo resuelve zewa-api desde la sesión.
 * La ubicación es de la estructura (SUPERADMIN): aquí solo coeficiente, expensa común, ocupación e inmobiliaria.
 */

const PROPERTIES_PATH = "/tenant/properties";

const propertyPath = (id: string) => `${PROPERTIES_PATH}/${parseInput(propertyIdSchema, id)}`;

// ── Lecturas (Server Components) ──

export async function listProperties(query: PropertyListQuery): Promise<PropertyList> {
  return tenantCall((config) =>
    zewaApi.get<PropertyList>(PROPERTIES_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

export async function getPropertiesSummary(): Promise<PropertiesSummary> {
  return tenantCall((config) =>
    zewaApi.get<PropertiesSummary>(`${PROPERTIES_PATH}/summary`, config).then(({ data }) => data),
  );
}

/** `null` si el inmueble no existe en el conjunto (la página muestra 404). */
export async function getProperty(id: string): Promise<PropertyDetail | null> {
  if (!propertyIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantCall((config) =>
      zewaApi.get<PropertyDetail>(propertyPath(id), config).then(({ data }) => data),
    ),
  );
}

// ── Mutaciones ──

export async function updateProperty(id: string, input: unknown): Promise<ActionResult<Property>> {
  return runAction(async () => {
    const body = parseInput(updatePropertySchema, input);
    const updated = await tenantCall((config) =>
      zewaApi.patch<Property>(propertyPath(id), body, config).then(({ data }) => data),
    );
    refreshTenantViews();
    return updated;
  });
}

export async function importProperties(formData: FormData): Promise<ActionResult<CsvImportResult>> {
  return runAction(() => importTenantCsv(`${PROPERTIES_PATH}/import`, formData));
}
