import "server-only";
import type { AxiosRequestConfig } from "axios";
import { revalidatePath } from "next/cache";
import { zewaApi } from "@/lib/api/zewa-api.server";
import {
  CSV_IMPORT_TIMEOUT_MS,
  csvAttachment,
  csvUploadBody,
} from "@/lib/api/csv-transfer.server";
import type { CsvImportResult } from "@/lib/forms/csv-import";
import { TENANT_SESSION } from "./session-tokens";
import { requireTenantSession, withTenantSession } from "./tenant-session.server";

/**
 * Llamada a zewa-api desde la zona del conjunto: re-verifica la sesión (las
 * Server Actions son endpoints públicos) y adjunta el token. Las capacidades
 * las decide zewa-api en cada llamada: un 403 vuelve como error de la acción.
 */
export async function tenantCall<T>(call: (config: AxiosRequestConfig) => Promise<T>): Promise<T> {
  await requireTenantSession();
  return withTenantSession(call);
}

/** Tras una mutación, refresca todas las vistas de la zona del conjunto. */
export function refreshTenantViews(): void {
  revalidatePath(TENANT_SESSION.areaPath, "layout");
}

/** Envía a zewa-api el CSV de una carga masiva (campo `file`). */
export async function importTenantCsv<T extends CsvImportResult = CsvImportResult>(
  path: string,
  formData: FormData,
): Promise<T> {
  const body = csvUploadBody(formData);
  const result = await tenantCall((config) =>
    zewaApi
      .post<T>(path, body, { ...config, timeout: CSV_IMPORT_TIMEOUT_MS })
      .then(({ data }) => data),
  );
  refreshTenantViews();
  return result;
}

/** Descarga (desde un Route Handler) un CSV de zewa-api, p. ej. una plantilla. */
export async function tenantCsvDownload(path: string, fileName: string): Promise<Response> {
  const content = await tenantCall((config) =>
    zewaApi
      .get<ArrayBuffer>(path, { ...config, responseType: "arraybuffer" })
      .then(({ data }) => data),
  );
  return csvAttachment(content, fileName);
}
