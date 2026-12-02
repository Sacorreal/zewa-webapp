import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/shared/table-card";
import { AppointCouncilMemberDialog } from "@/domains/council/components/appoint-council-member-dialog";
import { CouncilMembersTable } from "@/domains/council/components/council-members-table";
import { CouncilNotificationEmailCard } from "@/domains/council/components/council-notification-email-card";
import { getCouncilSettings, listCouncil } from "@/domains/council/services/council.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Consejo de administración" };

export default function CouncilPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <CurrentCouncil />
    </Suspense>
  );
}

async function CurrentCouncil() {
  const [members, settings, { tenant }] = await Promise.all([
    listCouncil(),
    getCouncilSettings(),
    requireTenantCapability(...VIEW_OR_MANAGE.council),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <CouncilNotificationEmailCard
        settings={settings}
        canManage={hasCapability(tenant.capabilities, CAPABILITY.CouncilManage)}
      />
      <div className="flex justify-end">
        <AppointCouncilMemberDialog members={members} />
      </div>
      <CouncilMembersTable members={members} scheme={tenant.locationScheme} />
    </div>
  );
}
