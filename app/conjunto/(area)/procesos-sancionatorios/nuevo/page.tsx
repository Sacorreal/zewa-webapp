import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { SanctionTypePicker } from "@/domains/sanction-processes/components/sanction-type-picker";
import { OPEN_SANCTION_CAPABILITIES } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Crear proceso sancionatorio" };

export default function NewSanctionProcessPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Crear nuevo proceso"
        description="Elige el tipo de proceso: cada uno tiene su propio procedimiento y requisitos."
      />
      <Suspense>
        <MissingTenantCodeNotice />
      </Suspense>
      <Suspense>
        <NewSanctionProcessContent />
      </Suspense>
    </>
  );
}

async function NewSanctionProcessContent() {
  await requireTenantCapability(...OPEN_SANCTION_CAPABILITIES);
  return <SanctionTypePicker />;
}
