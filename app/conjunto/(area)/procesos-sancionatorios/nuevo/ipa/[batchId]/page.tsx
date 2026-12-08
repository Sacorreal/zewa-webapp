import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { IpaBatchEditor } from "@/domains/ipa-flow/components/ipa-batch-editor";
import { getIpaBatch } from "@/domains/ipa-flow/services/ipa-batches.actions";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { formatCalendarDate } from "@/lib/format";

export const metadata: Metadata = { title: "Listado IPA" };

export default function IpaBatchPage({ params }: PageProps<"/conjunto/procesos-sancionatorios/nuevo/ipa/[batchId]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <IpaBatchContent params={params} />
    </Suspense>
  );
}

async function IpaBatchContent({ params }: { params: Promise<{ batchId: string }> }) {
  const { batchId } = await params;
  const [{ tenant }, batch] = await Promise.all([
    requireTenantCapability(CAPABILITY.SanctionsView, CAPABILITY.SanctionsIpaOpen),
    getIpaBatch(batchId),
  ]);
  if (!batch) notFound();
  return (
    <>
      <PageHeader
        eyebrow="Proceso IPA"
        title={`Asamblea del ${formatCalendarDate(batch.assembly.heldOn)}`}
        description={
          batch.status === "DRAFT"
            ? "Agrega las unidades que incumplieron su participación. El valor de cada sanción se calcula con la tabla vigente o el valor configurado."
            : "Listado confirmado: cada unidad tiene su expediente."
        }
      />
      <IpaBatchEditor batch={batch} scheme={tenant.locationScheme} />
    </>
  );
}
