import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { SanctionNumberingForm } from "@/domains/sanction-processes/components/sanction-numbering-form";
import { getSanctionNumbering } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { ConciliationStageForm } from "@/domains/sanction-settings/components/conciliation-stage-form";
import { CouncilAuthorityForm } from "@/domains/sanction-settings/components/council-authority-form";
import { IpaFineSettingForm } from "@/domains/sanction-settings/components/ipa-fine-setting-form";
import { SanctionScheduleSummary } from "@/domains/sanction-settings/components/sanction-schedule-form";
import {
  getConciliationStage,
  getCouncilAuthority,
  getIpaFineSetting,
  getSanctionSchedule,
} from "@/domains/sanction-settings/services/sanction-settings.actions";
import { SectionHeader } from "@/components/layout/section-header";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY, hasCapability, SANCTION_SETTINGS_CAPABILITIES, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Configuración de procesos sancionatorios" };

export default function SanctionNumberingPage() {
  return (
    <>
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
  const { tenant } = await requireTenantCapability(...SANCTION_SETTINGS_CAPABILITIES, ...VIEW_OR_MANAGE.fineSchedule);
  // Quien solo consulta la tabla de tasación entra directo a su pestaña.
  if (!hasCapability(tenant.capabilities, ...SANCTION_SETTINGS_CAPABILITIES)) redirect(TENANT_ROUTES.fineSchedule);
  const canNumber = hasCapability(tenant.capabilities, CAPABILITY.SanctionNumberingManage);
  const canManage = hasCapability(tenant.capabilities, CAPABILITY.SanctionSettingsManage);
  const [numbering, ipaFine, schedule, councilAuthority, conciliationStage] = await Promise.all([
    canNumber ? getSanctionNumbering() : Promise.resolve([]),
    getIpaFineSetting(),
    getSanctionSchedule(),
    getCouncilAuthority(),
    getConciliationStage(),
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
        <IpaFineSettingForm view={ipaFine} canManage={canManage} />
        <CouncilAuthorityForm view={councilAuthority} canManage={canManage} />
        <ConciliationStageForm view={conciliationStage} canManage={canManage} />
        <SanctionScheduleSummary schedule={schedule} />
      </div>
    </div>
  );
}
