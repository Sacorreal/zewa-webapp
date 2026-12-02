import type { Metadata } from "next";
import { Suspense } from "react";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { ProxyAuthorizationDialog } from "@/domains/members/components/proxy-authorization-dialog";
import { ProxyAuthorizationsTable } from "@/domains/members/components/proxy-authorizations-table";
import { listProxyAuthorizations } from "@/domains/members/services/proxy-authorizations.actions";
import { proxyListQuerySchema } from "@/domains/members/validations/members.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Apoderados" };

export default function ProxyAuthorizationsPage({ searchParams }: PageProps<"/conjunto/roles/apoderados">) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <ProxyToolbar />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <ProxyAuthorizationsResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** El diálogo usa la fecha de hoy: se resuelve por petición, no en el prerender. */
async function ProxyToolbar() {
  await requireTenantCapability(CAPABILITY.ProxyAuthorizationsManage);
  return (
    <div className="flex justify-end">
      <ProxyAuthorizationDialog />
    </div>
  );
}

async function ProxyAuthorizationsResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { tenant } = await requireTenantCapability(CAPABILITY.ProxyAuthorizationsManage);
  const params = await searchParams;
  const result = await listProxyAuthorizations(proxyListQuerySchema.parse(firstValues(params)));
  return (
    <div className="flex flex-col gap-4">
      <ProxyAuthorizationsTable authorizations={result.items} scheme={tenant.locationScheme} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.proxyAuthorizations, params, page)}
      />
    </div>
  );
}
