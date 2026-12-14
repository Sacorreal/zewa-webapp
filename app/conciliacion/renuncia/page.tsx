import { LinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLayout } from "@/components/layout/auth-card-layout";
import { AppProviders } from "@/components/providers/app-providers";
import { Skeleton } from "@/components/ui/skeleton";
import { ConciliationWaiverPanel } from "@/domains/psc-flow/components/conciliation/conciliation-waiver-panel";
import { validateConciliationWaiver } from "@/domains/psc-flow/services/conciliation-waiver.actions";

const EYEBROW = "Conciliación previa";

export const metadata: Metadata = {
  title: "Renuncia a la conciliación",
  robots: { index: false, follow: false },
};

/** Destino del enlace de la invitación a conciliar (`/conciliacion/renuncia?token=...`). */
export default function ConciliationWaiverPage({ searchParams }: PageProps<"/conciliacion/renuncia">) {
  return (
    <AppProviders>
      <Suspense fallback={<WaiverSkeleton />}>
        <Waiver searchParams={searchParams} />
      </Suspense>
    </AppProviders>
  );
}

async function Waiver({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { token } = await searchParams;
  const tokenValue = typeof token === "string" ? token : undefined;
  const result = await validateConciliationWaiver(tokenValue);

  if (!result.valid || !tokenValue || !result.data.open) {
    const reason = !result.valid
      ? result.reason
      : "La conciliación de este proceso ya terminó: la renuncia no procede.";
    return (
      <AuthCardLayout eyebrow={EYEBROW} title="Este enlace ya no es válido">
        <div className="flex items-start gap-3 text-sm text-ink">
          <LinkIcon className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
          <p>{reason}</p>
        </div>
      </AuthCardLayout>
    );
  }

  const { data: view } = result;
  return (
    <AuthCardLayout
      eyebrow={EYEBROW}
      title={`Hola, ${view.recipientName}`}
      description={`El Comité de Convivencia de ${view.tenantName} le invitó a una audiencia de conciliación. Si no desea conciliar, puede renunciar aquí.`}
    >
      <ConciliationWaiverPanel token={tokenValue} view={view} />
    </AuthCardLayout>
  );
}

function WaiverSkeleton() {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-subtle px-4">
      <Skeleton className="h-96 w-full max-w-md rounded-panel" />
    </main>
  );
}
