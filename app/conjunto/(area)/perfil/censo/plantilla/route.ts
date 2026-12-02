import { tenantCsvDownload } from "@/lib/auth/tenant-call.server";

/** Plantilla CSV del censo (la genera zewa-api). */
export function GET() {
  return tenantCsvDownload("/tenant/census/import-template", "plantilla-censo.csv");
}
