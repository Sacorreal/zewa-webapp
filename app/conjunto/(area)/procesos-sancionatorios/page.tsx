import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { bulkActionsFor } from "@/domains/sanction-cases/components/bulk-action-bar";
import { MissingTenantCodeNotice } from "@/domains/sanction-processes/components/missing-tenant-code-notice";
import { SanctionProcessesFilters } from "@/domains/sanction-processes/components/sanction-processes-filters";
import { SanctionProcessesTable } from "@/domains/sanction-processes/components/sanction-processes-table";
import { listSanctionProcesses } from "@/domains/sanction-processes/services/sanction-processes.actions";
import { sanctionListQuerySchema } from "@/domains/sanction-processes/validations/sanction-process.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { hasCapability, OPEN_SANCTION_CAPABILITIES, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Procesos sancionatorios" };

export default function SanctionProcessesPage({
  searchParams,
}: PageProps<"/conjunto/procesos-sancionatorios">) {
  return (
    <>
      <PageHeader
        eyebrow="Procesos sancionatorios"
        title="Procesos sancionatorios"
        description="Procesos de convivencia (PSC) y de incumplimiento de la participación en asamblea (IPA) de la copropiedad."
        actions={
          <Suspense>
            <NewSanctionButton />
          </Suspense>
        }
      />
      <Suspense>
        <MissingTenantCodeNotice />
      </Suspense>
      <Suspense>
        <SanctionProcessesFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <SanctionProcessesResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SanctionProcessesResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const [result, { tenant }] = await Promise.all([
    listSanctionProcesses(sanctionListQuerySchema.parse(firstValues(params))),
    requireTenantCapability(...VIEW_OR_MANAGE.sanctions),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <SanctionProcessesTable
        processes={result.items}
        scheme={tenant.locationScheme}
        bulkActions={bulkActionsFor(tenant.capabilities)}
      />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.sanctions, params, page)}
      />
    </div>
  );
}

/** Solo quien puede iniciar procesos ve el acceso a crearlos. */
async function NewSanctionButton() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.sanctions);
  if (!hasCapability(tenant.capabilities, ...OPEN_SANCTION_CAPABILITIES)) return null;
  return (
    <Link href={TENANT_ROUTES.newSanction} className={buttonVariants()}>
      <Plus data-icon="inline-start" aria-hidden="true" />
      Crear nuevo proceso
    </Link>
  );
}
