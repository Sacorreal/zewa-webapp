import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/shared/pagination";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ClientsFilters } from "@/domains/clients/components/clients-filters";
import { TableSkeleton } from "@/components/shared/table-card";
import { ClientsTable } from "@/domains/clients/components/clients-table";
import { listClients } from "@/domains/clients/services/clients.actions";
import { clientListQuerySchema } from "@/domains/clients/validations/client.schema";
import { firstValues, pageHref, type SearchParams } from "@/lib/routing/search-params";

export const metadata: Metadata = { title: "Clientes" };

export default function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  return (
    <>
      <PageHeader
        eyebrow="Administración global"
        title="Clientes"
        description="Conjuntos residenciales registrados en la plataforma."
        actions={
          <Link href="/admin/clients/new" className={buttonVariants()}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            Nuevo cliente
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-9" />}>
        <ClientsFilters />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <ClientsResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ClientsResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = clientListQuerySchema.parse(firstValues(params));
  const result = await listClients(query);

  return (
    <div className="flex flex-col gap-4">
      <ClientsTable clients={result.items} />
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        total={result.total}
        hrefFor={(page) => pageHref("/admin/clients", params, page)}
      />
    </div>
  );
}
