import "server-only";
import type { AxiosRequestConfig } from "axios";
import { revalidatePath } from "next/cache";
import { parseInput } from "@/lib/actions/parse-input";
import { ApiError } from "@/lib/api/api-error";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { type CsvImportResult, csvFileSchema } from "@/lib/forms/csv-import";
import { TENANT_SESSION } from "./session-tokens";
import { requireTenantAdministrator, withTenantSession } from "./tenant-session.server";

/**
 * Llamada a zewa-api para la administración del conjunto: re-verifica la
 * sesión y el rol (las Server Actions son endpoints públicos) y adjunta el token.
 */
export async function tenantAdminCall<T>(
  call: (config: AxiosRequestConfig) => Promise<T>,
): Promise<T> {
  await requireTenantAdministrator();
  return withTenantSession(call);
}

/** Lectura que devuelve `null` si el recurso no existe en el conjunto (la página muestra 404). */
export async function orNotFound<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Tras una mutación, refresca todas las vistas de la zona del conjunto. */
export function refreshTenantViews(): void {
  revalidatePath(TENANT_SESSION.areaPath, "layout");
}

/** Envía a zewa-api el CSV de una carga masiva (campo `file`). */
export async function importTenantCsv(path: string, formData: FormData): Promise<CsvImportResult> {
  const file = parseInput(csvFileSchema, formData.get("file"));
  const body = new FormData();
  body.set("file", file);
  const result = await tenantAdminCall((config) =>
    zewaApi.post<CsvImportResult>(path, body, config).then(({ data }) => data),
  );
  refreshTenantViews();
  return result;
}

/** Descarga (desde un Route Handler) un CSV de zewa-api, p. ej. una plantilla. */
export async function tenantCsvDownload(path: string, fileName: string): Promise<Response> {
  const content = await tenantAdminCall((config) =>
    zewaApi
      .get<ArrayBuffer>(path, { ...config, responseType: "arraybuffer" })
      .then(({ data }) => data),
  );
  return new Response(content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
