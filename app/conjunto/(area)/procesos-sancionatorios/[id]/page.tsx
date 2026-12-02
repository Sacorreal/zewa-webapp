import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SanctionProcessDetail } from "@/domains/sanction-processes/components/sanction-process-detail";
import { getSanctionProcess } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Proceso sancionatorio" };

export default function SanctionProcessPage({
  params,
}: PageProps<"/conjunto/procesos-sancionatorios/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <SanctionProcessContent params={params} />
    </Suspense>
  );
}

async function SanctionProcessContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [process, { tenant }] = await Promise.all([getSanctionProcess(id), requireTenantCapability(...VIEW_OR_MANAGE.sanctions)]);
  if (!process) notFound();
  return <SanctionProcessDetail process={process} scheme={tenant.locationScheme} />;
}
