import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SectionHeader } from "@/components/layout/section-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { CouncilMinutesNumberingCard } from "@/domains/council-sessions/components/council-minutes-numbering-card";
import { CouncilSessionsFilters } from "@/domains/council-sessions/components/council-sessions-filters";
import { CouncilSessionsTable } from "@/domains/council-sessions/components/council-sessions-table";
import {
  getCouncilMinutesNumbering,
  listCouncilSessions,
} from "@/domains/council-sessions/services/council-sessions.actions";
import { councilSessionListQuerySchema } from "@/domains/council-sessions/validations/council-session.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { CAPABILITY, hasCapability, VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Sesiones del consejo" };

export default function CouncilSessionsPage({ searchParams }: PageProps<"/conjunto/consejo/sesiones">) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <SessionsHeader />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <SessionsResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** «Nueva sesión» solo para el Consejo: el administrador consulta. */
async function SessionsHeader() {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.councilSessions);
  const canManage = hasCapability(tenant.capabilities, CAPABILITY.CouncilSessionsManage);
  return (
    <>
      <SectionHeader
        title="Sesiones del consejo"
        description="Convocatoria, asistencia, acta y firmas de cada sesión del Consejo de administración."
        actions={
          canManage && (
            <Link href={TENANT_ROUTES.newCouncilSession} className={buttonVariants()}>
              <Plus data-icon="inline-start" aria-hidden="true" />
              Nueva sesión
            </Link>
          )
        }
      />
      <CouncilSessionsFilters currentYear={new Date().getFullYear()} />
    </>
  );
}

async function SessionsResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { tenant } = await requireTenantCapability(...VIEW_OR_MANAGE.councilSessions);
  const params = await searchParams;
  const [result, numbering] = await Promise.all([
    listCouncilSessions(councilSessionListQuerySchema.parse(firstValues(params))),
    getCouncilMinutesNumbering(),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <CouncilSessionsTable sessions={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.councilSessions, params, page)}
      />
      <CouncilMinutesNumberingCard
        numbering={numbering}
        canConfigure={hasCapability(tenant.capabilities, CAPABILITY.CouncilSessionsManage)}
      />
    </div>
  );
}
