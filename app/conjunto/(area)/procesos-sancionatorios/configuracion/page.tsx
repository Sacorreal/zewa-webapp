import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { SanctionNumberingForm } from "@/domains/sanction-processes/components/sanction-numbering-form";
import { getSanctionNumbering } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Numeración de procesos sancionatorios" };

export default function SanctionNumberingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Numeración"
        description="Cada tipo de proceso lleva su propio consecutivo, que reinicia cada año. Define desde qué número inicia el año en curso."
      />
      <Suspense>
        <MissingTenantCodeNotice />
      </Suspense>
      <Suspense fallback={<DetailSkeleton />}>
        <SanctionNumberingContent />
      </Suspense>
    </>
  );
}

async function SanctionNumberingContent() {
  await requireTenantCapability(CAPABILITY.SanctionsView, CAPABILITY.SanctionNumberingManage);
  const numbering = await getSanctionNumbering();
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {numbering.map((item) => (
        <SanctionNumberingForm key={item.type} numbering={item} />
      ))}
    </div>
  );
}
