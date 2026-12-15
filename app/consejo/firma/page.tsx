import { LinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLayout } from "@/components/layout/auth-card-layout";
import { AppProviders } from "@/components/providers/app-providers";
import { Skeleton } from "@/components/ui/skeleton";
import { MinutesSignaturePanel } from "@/domains/council-sessions/components/minutes-signature-panel";
import { validateMinutesSignature } from "@/domains/council-sessions/services/council-minutes-signature.actions";

const EYEBROW = "Consejo de administración";

export const metadata: Metadata = {
  title: "Firma del acta del consejo",
  robots: { index: false, follow: false },
};

/** Destino del enlace del correo de solicitud de firma (`/consejo/firma?token=...`). */
export default function MinutesSignaturePage({ searchParams }: PageProps<"/consejo/firma">) {
  return (
    <AppProviders>
      <Suspense fallback={<SignatureSkeleton />}>
        <Signature searchParams={searchParams} />
      </Suspense>
    </AppProviders>
  );
}

async function Signature({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await searchParams;
  const tokenValue = typeof token === "string" ? token : undefined;
  const result = await validateMinutesSignature(tokenValue);

  if (!result.valid || !tokenValue) {
    return (
      <AuthCardLayout eyebrow={EYEBROW} title="Este enlace ya no es válido">
        <div className="flex items-start gap-3 text-sm text-ink">
          <LinkIcon className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
          <p>{result.valid ? "El enlace para firmar el acta no es válido." : result.reason}</p>
        </div>
      </AuthCardLayout>
    );
  }

  const { data: preview } = result;
  return (
    <AuthCardLayout
      eyebrow={EYEBROW}
      title={`Hola, ${preview.memberName}`}
      description={`${preview.tenantName} te solicita firmar electrónicamente el acta ${preview.minutesCode}. Revísala antes de responder.`}
    >
      <MinutesSignaturePanel token={tokenValue} preview={preview} />
    </AuthCardLayout>
  );
}

function SignatureSkeleton() {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-subtle px-4">
      <Skeleton className="h-96 w-full max-w-md rounded-panel" />
    </main>
  );
}
