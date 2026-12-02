"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { tenantCall } from "@/lib/auth/tenant-call.server";
import type { UnitStructure } from "../types/structure.types";

/**
 * Estructura del conjunto de la sesión (esquema de ubicación y unidades): la
 * única fuente de esos valores. La registra el SUPERADMIN; aquí solo se lee.
 */
export async function getTenantStructure(): Promise<ActionResult<UnitStructure>> {
  return runAction(() =>
    tenantCall((config) => zewaApi.get<UnitStructure>("/tenant/structure", config).then(({ data }) => data)),
  );
}
