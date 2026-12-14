import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { CouncilSessionDetail } from "@/domains/council-sessions/components/council-session-detail";
import { getCouncilSession } from "@/domains/council-sessions/services/council-sessions.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Sesión del consejo" };

export default function CouncilSessionPage({ params }: PageProps<"/conjunto/consejo/sesiones/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CouncilSessionContent params={params} />
    </Suspense>
  );
}

async function CouncilSessionContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ tenant }, session] = await Promise.all([
    requireTenantCapability(...VIEW_OR_MANAGE.councilSessions),
    getCouncilSession(id),
  ]);
  if (!session) notFound();
  return (
    <CouncilSessionDetail
      session={session}
      canManage={hasCapability(tenant.capabilities, CAPABILITY.CouncilSessionsManage)}
    />
  );
}
