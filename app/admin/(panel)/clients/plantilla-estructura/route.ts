import type { NextRequest } from "next/server";
import { csvAttachment } from "@/lib/api/csv-transfer.server";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import { parkingsPerUnitParams } from "@/lib/forms/parkings-per-unit";
import { unitLocationSchemeParams } from "@/lib/forms/unit-location-scheme";

/**
 * Plantilla CSV de la estructura para el esquema elegido en el formulario de
 * creación (`?unitSectionLabel=&unitLabel=&parkingsPerUnit=`); la genera y valida zewa-api.
 */
export async function GET(request: NextRequest) {
  await requireAdminSession();
  const content = await withAdminSession((config) =>
    zewaApi
      .get<ArrayBuffer>("/admin/clients/structure-template", {
        ...config,
        params: {
          ...unitLocationSchemeParams(request.nextUrl.searchParams),
          ...parkingsPerUnitParams(request.nextUrl.searchParams),
        },
        responseType: "arraybuffer",
      })
      .then(({ data }) => data),
  );
  return csvAttachment(content, "plantilla-estructura.csv");
}
