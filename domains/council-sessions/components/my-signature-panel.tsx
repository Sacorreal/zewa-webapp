"use client";

import { StatusPill } from "@/components/shared/status-pill";
import { TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatDateTime } from "@/lib/format";
import { SESSION_ROLE_LABELS, SIGNER_ANSWER_LABELS } from "../content/council-session-labels";
import { useAnswerMySignature } from "../hooks/use-council-sessions.hooks";
import type { Signer } from "../types/council-sessions.types";
import { MinutesSignatureForm } from "./minutes-signature-form";

interface MySignaturePanelProps {
  sessionId: string;
  signer: Signer;
  /** Vista previa de la firma registrada de quien consulta, si la tiene. */
  signaturePreviewUrl: string | null;
}

/** El consejero firmante responde la solicitud de firma desde su sesión iniciada. */
export function MySignaturePanel({ sessionId, signer, signaturePreviewUrl }: MySignaturePanelProps) {
  const answer = useAnswerMySignature(sessionId);
  const answered = signer.answer !== "PENDING";

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="type-h4 text-navy">Tu firma · {SESSION_ROLE_LABELS[signer.sessionRole]}</h3>
        <span className="flex items-center gap-2 text-sm text-ink-soft">
          <StatusPill {...SIGNER_ANSWER_LABELS[signer.answer]} />
          {signer.answeredAt && formatDateTime(signer.answeredAt)}
        </span>
      </div>
      {answered ? (
        <p className="text-sm text-ink-soft">
          Tu respuesta quedó registrada{signer.comment ? ` con el comentario: «${signer.comment}»` : ""}.
        </p>
      ) : (
        <>
          <p className="text-sm text-ink-soft">Revisa el acta de la sesión antes de responder.</p>
          <MinutesSignatureForm
            idPrefix="my-signature"
            memberName={signer.memberName}
            signaturePreviewUrl={signaturePreviewUrl}
            profileHref={TENANT_ROUTES.myProfile}
            pending={answer.isPending}
            error={answer.error?.message}
            onSubmit={(values) => answer.mutate(values)}
          />
        </>
      )}
    </section>
  );
}
