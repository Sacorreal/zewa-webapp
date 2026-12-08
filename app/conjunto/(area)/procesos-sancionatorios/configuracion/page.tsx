import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { SanctionNumberingForm } from "@/domains/sanction-processes/components/sanction-numbering-form";
import { getSanctionNumbering } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { IpaFineSettingForm } from "@/domains/sanction-settings/components/ipa-fine-setting-form";
import { SanctionScheduleSummary } from "@/domains/sanction-settings/components/sanction-schedule-form";
import { getIpaFineSetting, getSanctionSchedule } from "@/domains/sanction-settings/services/sanction-settings.actions";
import { SectionHeader } from "@/components/layout/section-header";
import { CAPABILITY, hasCapability } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Configuración de procesos sancionatorios" };

export default function SanctionNumberingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Configuración"
        description="Numeración, valor de la sanción IPA y cronograma de los procesos sancionatorios."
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
  const { tenant } = await requireTenantCapability(
    CAPABILITY.SanctionsView,
    CAPABILITY.SanctionNumberingManage,
    CAPABILITY.SanctionSettingsManage,
  );
  const canNumber = hasCapability(tenant.capabilities, CAPABILITY.SanctionNumberingManage);
  const [numbering, ipaFine, schedule] = await Promise.all([
    canNumber ? getSanctionNumbering() : Promise.resolve([]),
    getIpaFineSetting(),
    getSanctionSchedule(),
  ]);
  return (
    <div className="flex flex-col gap-8">
      {canNumber && (
        <section className="flex flex-col gap-4">
          <SectionHeader
            title="Numeración"
            description="Cada tipo de proceso lleva su propio consecutivo, que reinicia cada año. Define desde qué número inicia el año en curso."
          />
          <div className="grid gap-6 xl:grid-cols-2">
            {numbering.map((item) => (
              <SanctionNumberingForm key={item.type} numbering={item} />
            ))}
          </div>
        </section>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <IpaFineSettingForm
          view={ipaFine}
          canManage={hasCapability(tenant.capabilities, CAPABILITY.SanctionSettingsManage)}
        />
        <SanctionScheduleSummary schedule={schedule} />
      </div>
    </div>
  );
}
