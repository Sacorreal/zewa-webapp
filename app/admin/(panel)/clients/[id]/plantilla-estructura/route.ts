import { notFound } from "next/navigation";
import type { NextRequest } from "next/server";
import { csvAttachment } from "@/lib/api/csv-transfer.server";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { requireAdminSession, withAdminSession } from "@/lib/auth/admin-session.server";
import { clientIdSchema } from "@/domains/clients/validations/client.schema";

/** Plantilla CSV de la estructura con las columnas del esquema guardado del cliente. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/admin/clients/[id]/plantilla-estructura">) {
  await requireAdminSession();
  const { id } = await ctx.params;
  if (!clientIdSchema.safeParse(id).success) notFound();
  const content = await withAdminSession((config) =>
    zewaApi
      .get<ArrayBuffer>(`/admin/clients/${id}/structure-template`, { ...config, responseType: "arraybuffer" })
      .then(({ data }) => data),
  );
  return csvAttachment(content, "plantilla-estructura.csv");
}
