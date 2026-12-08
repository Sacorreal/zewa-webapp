import { tenantCsvDownload } from "@/lib/auth/tenant-call.server";

/** Plantilla CSV del listado IPA (la genera zewa-api con la ubicación del conjunto). */
export function GET() {
  return tenantCsvDownload("/tenant/ipa-batches/import-template", "plantilla-procesos-ipa.csv");
}
