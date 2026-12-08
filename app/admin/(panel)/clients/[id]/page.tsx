import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { ClientDetail } from "@/domains/clients/components/detail/client-detail";
import { getClient, getClientStructure } from "@/domains/clients/services/clients.actions";
import { DevCaseStatusPanel } from "@/domains/sanction-cases/components/dev-case-status-panel";
import { SanctionScheduleForm } from "@/domains/sanction-settings/components/sanction-schedule-form";
import {
  getClientSanctionSchedule,
  updateClientSanctionSchedule,
} from "@/domains/sanction-settings/services/admin-sanction-schedule.actions";

/** El cambio manual de estado de un expediente solo se ofrece en desarrollo. */
const SHOW_DEV_TOOLS = process.env.NODE_ENV === "development";

export const metadata: Metadata = { title: "Detalle del cliente" };

export default function ClientDetailPage({ params }: PageProps<"/admin/clients/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ClientDetailContent params={params} />
    </Suspense>
  );
}

async function ClientDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();
  const [structure, schedule] = await Promise.all([getClientStructure(id), getClientSanctionSchedule(id)]);
  return (
    <>
      <ClientDetail client={client} structure={structure} />
      <SanctionScheduleForm schedule={schedule} save={updateClientSanctionSchedule.bind(null, id)} />
      {SHOW_DEV_TOOLS && (
        <section className="flex flex-col gap-3 rounded-card border border-dashed border-amber bg-white p-5 sm:p-6">
          <h2 className="type-h4 text-navy">Expedientes sancionatorios (desarrollo)</h2>
          <DevCaseStatusPanel clientId={id} />
        </section>
      )}
    </>
  );
}
