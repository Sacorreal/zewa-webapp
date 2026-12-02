import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { Skeleton } from "@/components/ui/skeleton";
import { LinkMemberDialog } from "@/domains/members/components/link-member-dialog";
import { MembersFilters } from "@/domains/members/components/members-filters";
import { MembersTable } from "@/domains/members/components/members-table";
import { listMembers } from "@/domains/members/services/members.actions";
import { memberListQuerySchema } from "@/domains/members/validations/members.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Roles y responsabilidades" };

export default function MembersPage({ searchParams }: PageProps<"/conjunto/roles">) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <MembersToolbar />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-20" />}>
        <MembersFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <MembersResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MembersToolbar() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.members);
  if (!hasCapability(tenant.capabilities, CAPABILITY.RolesAssign)) return null;
  return (
    <div className="flex justify-end">
      <LinkMemberDialog />
    </div>
  );
}

async function MembersResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireTenantCapability(...VIEW_OR_MANAGE.members);
  const params = await searchParams;
  const result = await listMembers(memberListQuerySchema.parse(firstValues(params)));
  return (
    <div className="flex flex-col gap-4">
      <MembersTable members={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.members, params, page)}
      />
    </div>
  );
}
