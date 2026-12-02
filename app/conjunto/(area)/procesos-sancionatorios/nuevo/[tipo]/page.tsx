import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PendingPage } from "@/components/layout/pending-page";
import { SANCTION_TYPE_INFO } from "@/domains/sanction-processes/content/sanction-labels";
import { sanctionTypeSchema } from "@/domains/sanction-processes/validations/sanction-process.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Crear proceso sancionatorio" };

/** Punto de entrada del flujo de creación de cada tipo (se desarrolla en su propio requerimiento). */
export default function SanctionFlowPage({
  params,
}: PageProps<"/conjunto/procesos-sancionatorios/nuevo/[tipo]">) {
  return (
    <Suspense>
      <SanctionFlowContent params={params} />
    </Suspense>
  );
}

async function SanctionFlowContent({ params }: { params: Promise<{ tipo: string }> }) {
  await requireTenantCapability(CAPABILITY.SanctionsManage);
  const parsed = sanctionTypeSchema.safeParse((await params).tipo.toUpperCase());
  if (!parsed.success) notFound();
  const { label } = SANCTION_TYPE_INFO[parsed.data];

  return (
    <PendingPage
      title={`${label} (${parsed.data})`}
      description={`El flujo de creación de los procesos de ${label.toLowerCase()} está en preparación. Cuando esté disponible, desde aquí iniciarás el proceso y ZEWA le asignará su identificador.`}
      backHref={TENANT_ROUTES.sanctions}
      backLabel="Volver a procesos sancionatorios"
      className="rounded-card py-16"
    />
  );
}
