import { Suspense } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { CensusTabs } from "@/domains/census/components/census-tabs";
import { CensusToolbar, PersonalDataNotice } from "@/domains/census/components/census-toolbar";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

/** Censo del conjunto: personas, vehículos y mascotas de cada unidad, con una sola carga masiva. */
export default function CensusLayout({ children }: LayoutProps<"/conjunto/perfil/censo">) {
  return (
    <>
      <SectionHeader
        title="Censo"
        description="Personas, vehículos y mascotas de cada unidad. Las personas quedan pendientes hasta que confirmen sus datos."
        actions={
          <Suspense>
            <CensusToolbarLoader />
          </Suspense>
        }
      />
      <PersonalDataNotice />
      <CensusTabs />
      {children}
    </>
  );
}

async function CensusToolbarLoader() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.census);
  return (
    <CensusToolbar
      scheme={tenant.locationScheme}
      canManage={hasCapability(tenant.capabilities, CAPABILITY.CensusManage)}
    />
  );
}
