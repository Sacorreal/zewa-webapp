import { LinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLayout } from "@/components/layout/auth-card-layout";
import { AppProviders } from "@/components/providers/app-providers";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionInvitationPanel } from "@/domains/council-sessions/components/session-invitation-panel";
import { SESSION_KIND_LABELS } from "@/domains/council-sessions/content/council-session-labels";
import { validateSessionInvitation } from "@/domains/council-sessions/services/council-session-invitation.actions";
import { ATTENDANCE_ANSWERS, type AttendanceAnswer } from "@/domains/council-sessions/types/council-sessions.types";

const EYEBROW = "Consejo de administración";

export const metadata: Metadata = {
  title: "Convocatoria del consejo",
  robots: { index: false, follow: false },
};

const suggestedAnswer = (value: unknown): AttendanceAnswer | null =>
  ATTENDANCE_ANSWERS.find((answer) => answer === value) ?? null;

/** Destino de los botones del correo de convocatoria (`/consejo/convocatoria?token=...&respuesta=...`). */
export default function SessionInvitationPage({ searchParams }: PageProps<"/consejo/convocatoria">) {
  return (
    <AppProviders>
      <Suspense fallback={<InvitationSkeleton />}>
        <Invitation searchParams={searchParams} />
      </Suspense>
    </AppProviders>
  );
}

async function Invitation({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token, respuesta } = await searchParams;
  const tokenValue = typeof token === "string" ? token : undefined;
  const result = await validateSessionInvitation(tokenValue);

  if (!result.valid || !tokenValue) {
    return (
      <AuthCardLayout eyebrow={EYEBROW} title="Este enlace ya no es válido">
        <div className="flex items-start gap-3 text-sm text-ink">
          <LinkIcon className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
          <p>{result.valid ? "El enlace de la convocatoria no es válido." : result.reason}</p>
        </div>
      </AuthCardLayout>
    );
  }

  const { data: preview } = result;
  return (
    <AuthCardLayout
      eyebrow={EYEBROW}
      title={`Hola, ${preview.memberName}`}
      description={`${preview.tenantName} te convoca a una sesión ${SESSION_KIND_LABELS[preview.kind].toLowerCase()} del Consejo. Confirma si asistirás.`}
    >
      <SessionInvitationPanel token={tokenValue} preview={preview} suggested={suggestedAnswer(respuesta)} />
    </AuthCardLayout>
  );
}

function InvitationSkeleton() {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-subtle px-4">
      <Skeleton className="h-96 w-full max-w-md rounded-panel" />
    </main>
  );
}
