import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { IpaAssemblyPicker } from "@/domains/ipa-flow/components/ipa-assembly-picker";
import { listEligibleAssemblies, listIpaBatches } from "@/domains/ipa-flow/services/ipa-batches.actions";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { ipaBatchRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { formatCalendarDate } from "@/lib/format";

export const metadata: Metadata = { title: "Nuevo proceso IPA" };

export default function NewIpaPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Incumplimiento Participación Asamblea (IPA)"
        description="Elige la asamblea. Después agregarás las unidades que no participaron y revisarás el valor de cada sanción antes de notificar."
      />
      <Suspense>
        <MissingTenantCodeNotice />
      </Suspense>
      <Suspense fallback={<DetailSkeleton />}>
        <NewIpaContent />
      </Suspense>
    </>
  );
}

async function NewIpaContent() {
  await requireTenantCapability(CAPABILITY.SanctionsIpaOpen);
  const [assemblies, batches] = await Promise.all([listEligibleAssemblies(), listIpaBatches()]);
  const drafts = batches.filter(({ status }) => status === "DRAFT");
  return (
    <div className="flex flex-col gap-6">
      {drafts.length > 0 && (
        <section className="flex flex-col gap-2 rounded-card bg-subtle px-4 py-3 text-sm">
          <p className="font-medium text-navy">Listados en borrador</p>
          <ul className="flex flex-col gap-1">
            {drafts.map((draft) => (
              <li key={draft.id}>
                <Link href={ipaBatchRoute(draft.id)} className="text-petrol hover:underline">
                  {draft.assembly.code} · asamblea del {formatCalendarDate(draft.assembly.heldOn)} ({draft.itemCount}{" "}
                  {draft.itemCount === 1 ? "unidad" : "unidades"})
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <IpaAssemblyPicker assemblies={assemblies} />
    </div>
  );
}
