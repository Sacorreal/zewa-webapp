import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/shared/table-card";
import { CouncilHistoryTable } from "@/domains/council/components/council-members-table";
import { listCouncil } from "@/domains/council/services/council.actions";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Historial del consejo" };

export default function CouncilHistoryPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <CouncilHistory />
    </Suspense>
  );
}

async function CouncilHistory() {
  const [members, { tenant }] = await Promise.all([listCouncil(true), requireTenantCapability(...VIEW_OR_MANAGE.council)]);
  return <CouncilHistoryTable members={members} scheme={tenant.locationScheme} />;
}
