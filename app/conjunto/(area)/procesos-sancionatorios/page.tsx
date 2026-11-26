import type { Metadata } from "next";
import { Suspense } from "react";
import { PendingPage } from "@/components/layout/pending-page";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { requireTenantAdministrator } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Inasistencia a asamblea" };

export default function SanctionProcessesPage() {
  return (
    <Suspense>
      <SanctionProcessesContent />
    </Suspense>
  );
}

async function SanctionProcessesContent() {
  await requireTenantAdministrator();
  return (
    <PendingPage
      title="Inasistencia a asamblea"
      description="Aquí gestionarás los procesos por inasistencia a la asamblea. Mientras tanto, deja listos los inmuebles y el censo: serán la base de cada proceso."
      backHref={TENANT_ROUTES.properties}
      backLabel="Ir a inmuebles"
      className="rounded-card py-16"
    />
  );
}
