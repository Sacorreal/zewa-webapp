import type { Metadata } from "next";
import { Suspense } from "react";
import {
  TenantWelcome,
  TenantWelcomeSkeleton,
} from "@/domains/tenant-auth/components/tenant-welcome";
import { AdministratorOverview } from "@/domains/tenant-dashboard/components/administrator-overview";

export const metadata: Metadata = { title: "Inicio" };

/** Inicio del conjunto: bienvenida y, para el administrador, el resumen de la copropiedad. */
export default function TenantHomePage() {
  return (
    <>
      <Suspense fallback={<TenantWelcomeSkeleton />}>
        <TenantWelcome />
      </Suspense>
      <Suspense>
        <AdministratorOverview />
      </Suspense>
    </>
  );
}
