import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-card";
import { buttonVariants } from "@/components/ui/button";
import { AssembliesFilters } from "@/domains/assemblies/components/assemblies-filters";
import { AssembliesTable } from "@/domains/assemblies/components/assemblies-table";
import { listAssemblies } from "@/domains/assemblies/services/assemblies.actions";
import { assemblyListQuerySchema } from "@/domains/assemblies/validations/assembly.schema";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";
import { VIEW_OR_MANAGE } from "@/lib/auth/capabilities";
import { requireTenantCapability } from "@/lib/auth/tenant-session.server";

export const metadata: Metadata = { title: "Asambleas generales" };

export default function AssembliesPage({ searchParams }: PageProps<"/conjunto/asambleas">) {
  return (
    <>
      <PageHeader
        eyebrow="Asambleas"
        title="Asambleas generales"
        description="Expediente documental de cada asamblea de copropietarios: convocatoria, asistencia, poderes, acta y soportes."
        actions={
          <Link href={TENANT_ROUTES.newAssembly} className={buttonVariants()}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Registrar asamblea
          </Link>
        }
      />
      <Suspense>
        <AssembliesFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <AssembliesResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AssembliesResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireTenantCapability(...VIEW_OR_MANAGE.assemblies);
  const params = await searchParams;
  const result = await listAssemblies(assemblyListQuerySchema.parse(firstValues(params)));

  return (
    <div className="flex flex-col gap-4">
      <AssembliesTable assemblies={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref(TENANT_ROUTES.assemblies, params, page)}
      />
    </div>
  );
}
