import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { MemberDetail } from "@/domains/members/components/member-detail";
import { getMember } from "@/domains/members/services/members.actions";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Persona del conjunto" };

export default function MemberPage({ params }: PageProps<"/conjunto/roles/[membershipId]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <MemberContent params={params} />
    </Suspense>
  );
}

async function MemberContent({ params }: { params: Promise<{ membershipId: string }> }) {
  const { membershipId } = await params;
  const [member, { tenant }] = await Promise.all([
    getMember(membershipId),
    requireTenantCapability(...VIEW_OR_MANAGE.members),
  ]);
  if (!member) notFound();

  return (
    <MemberDetail
      member={member}
      scheme={tenant.locationScheme}
      canAssignRoles={hasCapability(tenant.capabilities, CAPABILITY.RolesAssign)}
      canManageMembership={hasCapability(tenant.capabilities, CAPABILITY.MembersManage)}
    />
  );
}
