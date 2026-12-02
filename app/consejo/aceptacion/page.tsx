import { LinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLayout } from "@/components/layout/auth-card-layout";
import { AppProviders } from "@/components/providers/app-providers";
import { Skeleton } from "@/components/ui/skeleton";
import { CouncilAnswerPanel } from "@/domains/council/components/council-answer-panel";
import { validateCouncilAcceptance } from "@/domains/council/services/council-acceptance.actions";

const EYEBROW = "Consejo de administración";

export const metadata: Metadata = {
  title: "Nombramiento en el consejo",
  robots: { index: false, follow: false },
};

/** Destino del enlace del correo de nombramiento (`/consejo/aceptacion?token=...`). */
export default function CouncilAcceptancePage({ searchParams }: PageProps<"/consejo/aceptacion">) {
  return (
    <AppProviders>
      <Suspense fallback={<AcceptanceSkeleton />}>
        <Acceptance searchParams={searchParams} />
      </Suspense>
    </AppProviders>
  );
}

async function Acceptance({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await searchParams;
  const tokenValue = typeof token === "string" ? token : undefined;
  const result = await validateCouncilAcceptance(tokenValue);

  if (!result.valid || !tokenValue) {
    return (
      <AuthCardLayout eyebrow={EYEBROW} title="Este enlace ya no es válido">
        <div className="flex items-start gap-3 text-sm text-ink">
          <LinkIcon className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
          <p>{result.valid ? "El enlace del nombramiento no es válido." : result.reason}</p>
        </div>
      </AuthCardLayout>
    );
  }

  const { data: preview } = result;
  return (
    <AuthCardLayout
      eyebrow={EYEBROW}
      title={`Hola, ${preview.memberName}`}
      description={`La administración de ${preview.tenantName} te nombró en su consejo de administración. Confirma si aceptas el nombramiento.`}
    >
      <CouncilAnswerPanel token={tokenValue} preview={preview} />
    </AuthCardLayout>
  );
}

function AcceptanceSkeleton() {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-subtle px-4">
      <Skeleton className="h-96 w-full max-w-md rounded-panel" />
    </main>
  );
}
