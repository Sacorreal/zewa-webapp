import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/shared/table-card";
import { CatalogRolesTable } from "@/domains/authorization-catalog/components/catalog-roles-table";
import { listCatalogRoles } from "@/domains/authorization-catalog/services/authorization-catalog.actions";

export const metadata: Metadata = { title: "Roles" };

export default function CatalogRolesPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <CatalogRoles />
    </Suspense>
  );
}

async function CatalogRoles() {
  return <CatalogRolesTable roles={await listCatalogRoles()} />;
}
