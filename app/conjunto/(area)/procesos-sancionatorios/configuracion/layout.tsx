import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SanctionSettingsTabs } from "@/domains/sanction-settings/components/sanction-settings-tabs";
import { requireTenantSession } from "@/lib/auth/tenant-session.server";

/** Configuración sancionatoria: pestañas General (numeración, valor IPA, facultad del Consejo, cronograma) y Tabla de tasación. */
export default function SanctionSettingsLayout({
  children,
}: LayoutProps<"/conjunto/procesos-sancionatorios/configuracion">) {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Configuración"
        description="Numeración, valor de la sanción IPA, facultad sancionatoria del Consejo, cronograma y tabla de tasación de los procesos sancionatorios."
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
  return <SanctionSettingsTabs capabilities={tenant.capabilities} />;
}
