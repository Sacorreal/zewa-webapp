import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/layout/detail-skeleton";
import { Fact } from "@/components/shared/fact";
import { CatalogRoleForm } from "@/domains/authorization-catalog/components/catalog-role-form";
import { RoleCapabilitiesChecklist } from "@/domains/authorization-catalog/components/role-capabilities-checklist";
import {
  ADMIN_AUTHORIZATION_ROUTES,
  ROLE_COMPLEMENT_LABELS,
  ROLE_MANAGER_LABELS,
} from "@/domains/authorization-catalog/content/authorization-catalog.content";
import {
  getCatalogRole,
  listCatalogCapabilities,
} from "@/domains/authorization-catalog/services/authorization-catalog.actions";
import { orNotFound } from "@/lib/api/or-not-found";

export const metadata: Metadata = { title: "Rol" };

export default function CatalogRolePage({ params }: PageProps<"/admin/roles/[code]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CatalogRoleContent params={params} />
    </Suspense>
  );
}

async function CatalogRoleContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [role, capabilities] = await Promise.all([
    orNotFound(() => getCatalogRole(code)),
    listCatalogCapabilities(),
  ]);
  if (!role) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={ADMIN_AUTHORIZATION_ROUTES.roles}
        className="flex w-fit items-center gap-1 text-sm text-ink-soft hover:text-navy"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Todos los roles
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card">
          <h2 className="font-heading text-lg font-semibold text-navy">{role.name}</h2>
          <div className="grid gap-4">
            <Fact label="Código">
              <span className="font-mono">{role.code}</span>
            </Fact>
            <Fact label="Quién lo asigna">{ROLE_MANAGER_LABELS[role.managedBy]}</Fact>
            <Fact label="Relación complementaria">{ROLE_COMPLEMENT_LABELS[role.complement]}</Fact>
            <Fact label="Asignaciones vigentes">{role.activeAssignments}</Fact>
          </div>
          <CatalogRoleForm role={role} />
        </section>
        <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card">
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy">Capacidades</h2>
            <p className="text-sm text-ink-soft">
              Las personas con este rol vigente tendrán la unión de estas capacidades con las de sus demás roles.
            </p>
          </div>
          <RoleCapabilitiesChecklist role={role} capabilities={capabilities} />
        </section>
      </div>
    </div>
  );
}
