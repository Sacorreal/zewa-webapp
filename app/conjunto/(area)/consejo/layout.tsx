import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CouncilTabs } from "@/domains/council/components/council-tabs";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";

/** Consejo de administración: vigente, historial y sesiones; cada página verifica sus capacidades. */
export default function CouncilLayout({ children }: LayoutProps<"/conjunto/consejo">) {
  return (
    <>
      <PageHeader
        eyebrow="Gobierno"
        title="Consejo de administración"
        description="Miembros del consejo y sus nombramientos, que quedan en firme cuando la persona los acepta desde su correo, y las sesiones del consejo con sus actas."
      />
      <Suspense>
        <Tabs />
      </Suspense>
      {children}
    </>
  );
}

async function Tabs() {
  const { tenant } = await requireTenantSession();
  return <CouncilTabs capabilities={tenant.capabilities} />;
}
