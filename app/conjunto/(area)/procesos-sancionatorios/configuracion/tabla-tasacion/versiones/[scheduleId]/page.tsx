import { FilePlus2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { SectionHeader } from "@/components/layout/section-header";
import { buttonVariants } from "@/components/ui/button";
import { BackToSchedule } from "@/domains/fine-schedules/components/back-to-schedule";
import { FineScheduleVersionSummary } from "@/domains/fine-schedules/components/fine-schedule-version-summary";
import { getFineScheduleVersion } from "@/domains/fine-schedules/services/fine-schedules.actions";
import { fineScheduleEditorRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Versión de la tabla de tasación" };

export default function FineScheduleVersionPage({
  params,
}: PageProps<"/conjunto/procesos-sancionatorios/configuracion/tabla-tasacion/versiones/[scheduleId]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <FineScheduleVersionContent params={params} />
    </Suspense>
  );
}

async function FineScheduleVersionContent({ params }: { params: Promise<{ scheduleId: string }> }) {
  const { scheduleId } = await params;
  const [{ tenant }, schedule] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.fineSchedule),
    getFineScheduleVersion(scheduleId),
  ]);
  if (!schedule) notFound();
  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        leading={<BackToSchedule assemblyId={schedule.assemblyId} />}
        title={`Versión ${schedule.version}`}
        description="Versión confirmada: no se edita ni se borra. Los procesos tasados con ella conservan su valor."
        actions={
          hasCapability(tenant.capabilities, CAPABILITY.FineScheduleManage) && (
            <Link href={fineScheduleEditorRoute({ versionId: schedule.id })} className={buttonVariants({ variant: "outline" })}>
              <FilePlus2 data-icon="inline-start" aria-hidden="true" />
              Nueva versión a partir de esta
            </Link>
          )
        }
      />
      <FineScheduleVersionSummary schedule={schedule} />
    </div>
  );
}
