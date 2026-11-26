import { tenantCsvDownload } from "@/lib/auth/tenant-admin.server";

/** Plantilla CSV de inmuebles (la genera zewa-api). */
export function GET() {
  return tenantCsvDownload("/tenant/properties/import-template", "plantilla-inmuebles.csv");
}
